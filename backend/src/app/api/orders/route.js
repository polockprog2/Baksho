import prisma from "@/lib/prisma"
import { orderSchema } from "@/lib/validations"
import { NextResponse } from "next/server"
import { withAuth } from "@/lib/withAuth"
import logger from "@/lib/logger"
import { handleApiError } from "@/lib/errorHandler"

const TAX_RATE = 0.08
const FREE_DELIVERY_THRESHOLD = 50
const STANDARD_DELIVERY_FEE = 4.99
const roundCurrency = (value) => Math.round(value * 100) / 100

class OrderValidationError extends Error {
    constructor(message, status = 400) {
        super(message)
        this.name = "OrderValidationError"
        this.status = status
    }
}

export const GET = withAuth(async function GET(req) {
    try {
        const session = req.session

        const { searchParams } = new URL(req.url)
        const page = parseInt(searchParams.get("page") || "1")
        const limit = parseInt(searchParams.get("limit") || "10")
        const status = searchParams.get("status")
        const userId = searchParams.get("userId")
        const search = searchParams.get("search")

        const skip = (page - 1) * limit

        let where = {}

        // If user is not admin, only show their own orders
        if (session.user.role !== "ADMIN") {
            where.userId = session.user.id
        } else if (userId) {
            where.userId = userId
        }

        if (status) {
            where.status = status.toUpperCase()
        }

        if (search) {
            where.OR = [
                { id: { contains: search, mode: 'insensitive' } },
                { user: { email: { contains: search, mode: 'insensitive' } } }
            ]
        }

        logger.info(`Fetching orders [page=${page}, status=${status}, user=${session.user.id}]`);

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where,
                include: {
                    items: {
                        include: {
                            variant: {
                                include: {
                                    product: {
                                        include: {
                                            images: { take: 1 }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    address: true,
                    user: { select: { id: true, email: true, name: true } }
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit
            }),
            prisma.order.count({ where })
        ])

        return NextResponse.json({
            data: orders,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        })
    } catch (error) {
        return handleApiError(error, "Orders GET");
    }
})

export const POST = withAuth(async function POST(req) {
    try {
        const session = req.session

        const body = await req.json()
        const validated = orderSchema.parse(body)

        logger.info(`Creating new order for user: ${session.user.id}`);

        // Collapse duplicate variantIds in the payload so stock checks are exact
        const quantityByVariant = new Map()
        for (const item of validated.items) {
            quantityByVariant.set(
                item.variantId,
                (quantityByVariant.get(item.variantId) || 0) + item.quantity
            )
        }
        const normalizedItems = Array.from(quantityByVariant.entries()).map(
            ([variantId, quantity]) => ({ variantId, quantity })
        )

        // Transaction to validate pricing/stock, apply coupon, create order, and update inventory
        const order = await prisma.$transaction(async (tx) => {
            // 1. Resolve delivery address (enforce ownership on saved addresses)
            let addressData;
            if (validated.deliveryAddressId) {
                const originalAddr = await tx.address.findUnique({
                    where: { id: validated.deliveryAddressId }
                });
                if (!originalAddr || originalAddr.userId !== session.user.id) {
                    throw new OrderValidationError("Delivery address not found", 404);
                }
                addressData = {
                    street: originalAddr.street,
                    city: originalAddr.city,
                    state: originalAddr.state,
                    zipCode: originalAddr.zipCode,
                    country: originalAddr.country
                };
            } else if (validated.deliveryAddress) {
                addressData = {
                    street: validated.deliveryAddress.street,
                    city: validated.deliveryAddress.city,
                    state: validated.deliveryAddress.state,
                    zipCode: validated.deliveryAddress.zipCode,
                    country: validated.deliveryAddress.country || 'USA'
                };
            } else {
                throw new OrderValidationError("Delivery address is required", 400);
            }

            // 2. Load authoritative variant prices & atomically reserve stock
            const orderItemsData = []
            let subtotal = 0

            for (const item of normalizedItems) {
                const variant = await tx.productVariant.findUnique({
                    where: { id: item.variantId },
                    select: {
                        id: true,
                        name: true,
                        price: true,
                        stock: true,
                        product: { select: { name: true, isActive: true } }
                    }
                });
                if (!variant || !variant.product.isActive) {
                    throw new OrderValidationError(`Product variant ${item.variantId} not found`, 404);
                }

                // Atomic conditional decrement prevents overselling under concurrent requests
                const updatedStock = await tx.productVariant.updateMany({
                    where: { id: item.variantId, stock: { gte: item.quantity } },
                    data: { stock: { decrement: item.quantity } }
                });
                if (updatedStock.count === 0) {
                    throw new OrderValidationError(
                        `Insufficient stock for "${variant.product.name} (${variant.name})": requested ${item.quantity}, only ${variant.stock} available`,
                        409
                    );
                }

                subtotal += variant.price * item.quantity
                orderItemsData.push({
                    variantId: variant.id,
                    quantity: item.quantity,
                    price: variant.price
                })
            }

            subtotal = roundCurrency(subtotal)

            // 3. Recompute coupon discount authoritatively from DB
            let appliedCouponId = null
            let couponDiscount = 0

            if (validated.couponId) {
                const coupon = await tx.coupon.findUnique({
                    where: { id: validated.couponId }
                })

                if (!coupon || !coupon.isActive) {
                    throw new OrderValidationError("Coupon is invalid or no longer active", 400)
                }
                if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
                    throw new OrderValidationError("This coupon has expired", 400)
                }
                if (coupon.minOrder && subtotal < coupon.minOrder) {
                    throw new OrderValidationError(`This coupon requires a minimum order of $${coupon.minOrder.toFixed(2)}`, 400)
                }

                // Atomic usage check & increment
                if (coupon.maxUses !== null) {
                    const updatedCoupon = await tx.coupon.updateMany({
                        where: { id: coupon.id, isActive: true, usedCount: { lt: coupon.maxUses } },
                        data: { usedCount: { increment: 1 } }
                    })
                    if (updatedCoupon.count === 0) {
                        throw new OrderValidationError("This coupon has reached its usage limit", 400)
                    }
                } else {
                    await tx.coupon.update({
                        where: { id: coupon.id },
                        data: { usedCount: { increment: 1 } }
                    })
                }

                if (coupon.type === 'PERCENTAGE') {
                    const discount = subtotal * (coupon.value / 100)
                    couponDiscount = coupon.maxDiscount ? Math.min(discount, coupon.maxDiscount) : discount
                } else if (coupon.type === 'FIXED') {
                    couponDiscount = Math.min(coupon.value, subtotal)
                }

                couponDiscount = roundCurrency(couponDiscount)
                appliedCouponId = coupon.id
            }

            // 4. Recompute tax, delivery fee, and grand total server-side
            const afterDiscount = Math.max(0, subtotal - couponDiscount)
            const tax = roundCurrency(afterDiscount * TAX_RATE)
            const deliveryFee = afterDiscount > FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE
            const total = roundCurrency(afterDiscount + tax + deliveryFee)

            // 5. Create Order
            const newOrder = await tx.order.create({
                data: {
                    userId: session.user.id,
                    subtotal,
                    tax,
                    deliveryFee,
                    total,
                    paymentMethod: validated.paymentMethod,
                    couponId: appliedCouponId,
                    couponDiscount,
                    status: 'PENDING',
                    address: {
                        create: addressData
                    },
                    items: {
                        create: orderItemsData
                    }
                },
                include: {
                    items: true,
                    address: true,
                    user: { select: { id: true, email: true, name: true } }
                }
            })

            // 6. Log inventory decrements
            await tx.inventoryLog.createMany({
                data: normalizedItems.map(item => ({
                    variantId: item.variantId,
                    change: -item.quantity,
                    reason: `Order #${newOrder.id}`
                }))
            })

            return newOrder
        })

        return NextResponse.json(order, { status: 201 })
    } catch (error) {
        if (error instanceof OrderValidationError) {
            return NextResponse.json({ error: error.message }, { status: error.status })
        }
        return handleApiError(error, "Orders POST");
    }
})

