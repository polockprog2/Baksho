import { PrismaClient } from "@prisma/client";

// Cache on globalThis in every environment. server.js uses the same singleton,
// so the custom HTTP server and the route handlers share one connection pool.
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma || new PrismaClient();

globalForPrisma.prisma = prisma;

export default prisma;
