# AGENTS.md — Baksho E-Commerce Brain & Handoff

> **Last Updated:** 2026-12-19  
> **Repo:** `e:\ecommerce-site01`  
> **Purpose:** Single source of truth for any AI agent or developer taking over this repository.  
> **Companion files:** [SKILL.md](./SKILL.md) for runbooks/recipes; [DEPLOYMENT.md](./DEPLOYMENT.md) for the current deployment state, required Vercel env vars, and deploy checklist.

---

## 1. Project Overview

**Baksho** is a full-stack online grocery e-commerce platform split into two independent **Next.js 16.1.6** (React 19.2.3, App Router, JavaScript) applications backed by **PostgreSQL** via **Prisma 6.19.2**, with real-time customer support powered by **Socket.io 4.8.3**.

| App | Directory | Dev Port | Start Command | Notes |
| --- | --- | --- | --- | --- |
| Frontend (Storefront + Admin UI) | `frontend/` | `3000` | `npm run dev` (`next dev -p 3000 --turbo`) | Proxies `/api/*` to backend via `next.config.mjs` rewrites |
| Backend (REST API + Socket.io) | `backend/` | `3001` | `npm run dev` (`node server.js`) | Custom HTTP server hosting Next.js + Socket.io |
| Database | PostgreSQL | `5432` | Docker (`baksho_db`) or Supabase | Schema in `backend/prisma/schema.prisma` |

> **Important:** `README.md` and `ARCHITECTURE.md` are **outdated** (they still claim 19 endpoints, 8 models, and Prisma 7.4.0). Always trust the actual codebase (`backend/prisma/schema.prisma`, `backend/package.json`, `frontend/package.json`) and this file.

---

## 2. Tech Stack

- **Frontend (`frontend/package.json`):**
  - Next.js `16.1.6`, React `19.2.3`, `reactCompiler: true`, `output: 'standalone'`
  - Tailwind CSS `v4` (`@tailwindcss/postcss`), `embla-carousel-react`, `recharts`, `react-hot-toast`
  - Auth: `next-auth` `4.24.13` (`SessionProvider` in `Providers.js`)
  - Chat UI: `@chatscope/chat-ui-kit-react` + `socket.io-client` `4.8.3`
  - Other installed client: `@supabase/supabase-js` `2.97.0`
  - Testing: Playwright (`@playwright/test` `1.58.2`)

- **Backend (`backend/package.json`):**
  - Next.js `16.1.6`, React `19.2.3`, custom HTTP entry `backend/server.js`, `output: 'standalone'`
  - ORM & DB: Prisma `6.19.2` (`@prisma/client` + `@auth/prisma-adapter`) on PostgreSQL
  - Auth: `next-auth` `4.24.13` (Credentials provider, JWT strategy) + `bcryptjs` `3.0.3`
  - Validation: `zod` `4.3.6`
  - Email: `resend` `6.17.2` (falls back to console log when `RESEND_API_KEY` is missing)
  - Realtime: `socket.io` `4.8.3` (mounted directly on `backend/server.js`)
  - Testing: Playwright (`@playwright/test` `1.58.2`)

---

## 3. Repository Structure

```text
ecommerce-site01/
├── AGENTS.md                        # This file — architecture & handoff brain
├── SKILL.md                         # Operational runbooks & feature recipes
├── docker-compose.yml               # Local stack: db (5432), backend (3001), frontend (3000)
├── sample_products.csv              # CSV format sample for POST /api/products/bulk
├── SUPABASE_SCHEMA.sql              # Legacy/Supabase SQL reference
├── .kiro/specs/chat-support-supabase/  # Spec docs (implementation uses Socket.io + Prisma)
│
├── backend/
│   ├── server.js                    # Custom HTTP server: Next.js handler + Socket.io server
│   ├── next.config.mjs              # output: 'standalone', reactCompiler: true
│   ├── prisma/
│   │   ├── schema.prisma            # 22 models, 6 enums (source of truth)
│   │   ├── seed.js                  # Demo data seeder
│   │   ├── migrate.js               # Custom migration helper
│   │   ├── backup-data.js           # Data backup script -> backup.json
│   │   └── rls-policies.sql         # Postgres/Supabase RLS policies
│   ├── src/
│   │   ├── middleware.js            # CORS + in-memory rate limiter for /api/:path*
│   │   ├── lib/
│   │   │   ├── auth.js              # NextAuth authOptions (Credentials, JWT, emailVerified check)
│   │   │   ├── prisma.js            # Singleton PrismaClient
│   │   │   ├── withAuth.js          # withAuth / withAdminAuth route wrappers
│   │   │   ├── errorHandler.js      # handleApiError (ZodError, P2002, 401/403, 500)
│   │   │   ├── logger.js            # Standardized console logger
│   │   │   ├── mail.js              # Resend email helpers (verify, reset, subscribe)
│   │   │   └── validations.js       # Zod schemas (product, variant, auth, category, order, user)
│   │   └── app/api/                 # 32 route handler files (see Section 5)
│   └── tests/api.spec.js            # Playwright API tests
│
└── frontend/
    ├── next.config.mjs              # output: 'standalone', rewrites /api/:path* -> backend
    ├── src/
    │   ├── api/                     # API client wrappers around apiClient.js
    │   │   ├── apiClient.js         # Fetch wrapper (base: NEXT_PUBLIC_API_URL, credentials: 'include')
    │   │   ├── product.api.js       # Product & category calls
    │   │   ├── order.api.js         # Order calls
    │   │   ├── user.api.js          # User & address calls
    │   │   ├── coupon.api.js        # Coupon calls
    │   │   ├── wishlist.api.js      # Wishlist calls
    │   │   ├── settings.api.js      # Settings / homepage CMS calls
    │   │   └── dashboard.api.js     # Admin dashboard stats calls
    │   ├── context/                 # Global state (nested in src/app/layout.js)
    │   │   ├── LanguageContext.js   # i18n (translations in src/data/translations.js)
    │   │   ├── UIContext.js         # Global UI state
    │   │   ├── UserContext.js       # NextAuth session wrapper + profile/address mutations
    │   │   ├── WishlistContext.js   # Wishlist state
    │   │   ├── BannerContext.js     # Promotional banners state
    │   │   └── CartContext.js       # Cart + coupon state persisted in localStorage
    │   ├── app/
    │   │   ├── layout.js            # Root provider stack + StyledJsxRegistry + Inter font
    │   │   ├── page.js              # Storefront home (server-side fetched)
    │   │   ├── products/            # Catalog & /products/[id]
    │   │   ├── categories/          # Category browsing
    │   │   ├── deals/               # /deals/value, /deals/weekly
    │   │   ├── cart/, checkout/, order-success/, wishlist/, profile/
    │   │   ├── login/, register/, verify-email/, forgot-password/, reset-password/
    │   │   └── admin/               # Admin portal (layout.js guards role === ADMIN)
    │   │       ├── page.js          # Dashboard KPIs & charts
    │   │       ├── products/, categories/, inventory/, orders/, banners/
    │   │       ├── coupons/, reviews/, users/, support/, settings/, settings/homepage/
    │   └── components/              # Shared UI, HeroBanner, SupportChatWindow, CartDrawer, etc.
    └── tests/home.spec.js           # Playwright frontend tests
```

---

## 4. Database Schema (`backend/prisma/schema.prisma`)

PostgreSQL using `DATABASE_URL` and `DIRECT_URL`.

- **Enums (6):**
  - `Role` (`CUSTOMER`, `ADMIN`)
  - `OrderStatus` (`PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `IN_TRANSIT`)
  - `PaymentStatus` (`PENDING`, `PAID`, `FAILED`, `REFUNDED`)
  - `AddressType` (`HOME`, `OFFICE`)
  - `CouponType` (`PERCENTAGE`, `FIXED`)
  - `NotificationType` (`ORDER_UPDATE`, `LOW_STOCK`, `NEW_ORDER`, `PROMOTION`, `SYSTEM`)

- **Models (22):**
  - **Auth & Users:** `User`, `Account`, `Session`, `VerificationToken`, `Address`
  - **Catalog:** `Category` (self-referencing nested tree via `parentId`), `Product`, `ProductVariant` (price, originalPrice, stock, sku), `ProductImage`, `InventoryLog`
  - **Cart & Wishlist:** `Cart`, `CartItem`, `Wishlist`, `WishlistItem`
  - **Orders & Payments:** `Order`, `OrderAddress`, `OrderItem` (references `ProductVariant`, **not** `Product`), `Payment`
  - **Engagement & CMS:** `Review`, `Banner`, `Setting` (key/value/group, e.g. `group: 'homepage'`), `Coupon`, `Subscriber`
  - **Ops & Analytics:** `Metric`, `ActivityLog`, `Notification`
  - **Live Support Chat:** `ChatSession` (keyed by unique `visitorId`, optional `userId`), `ChatMessage` (`sender`: `"user"` | `"admin"`)

> **Schema fact:** Prices and stock live on `ProductVariant`, not on `Product`. Orders reference `variantId`.

---

## 5. Backend API Surface (`backend/src/app/api/`)

All routes pass through `backend/src/middleware.js` which sets CORS (`ALLOWED_ORIGIN`, default `http://localhost:3000`) and applies in-memory IP rate limiting (production: `30/min` auth, `100/min` general API; development: `5x` relaxed multiplier).

| Domain | Endpoints |
| --- | --- |
| **Health** | `GET /api/health` (checks `SELECT 1`, returns 200 or 503) |
| **Auth** | `/api/auth/[...nextauth]`, `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/verify`, `POST /api/auth/resend-verification`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| **Homepage & CMS** | `GET /api/homepage` (bundled featured, new arrivals, deals, categories), `/api/banners`, `/api/banners/[id]`, `/api/settings`, `/api/settings/homepage` (`GET`, admin `PUT`) |
| **Catalog** | `/api/categories`, `/api/categories/[id]`, `/api/products`, `/api/products/[id]`, `/api/products/bulk` (admin CSV upload), `/api/products/inventory` |
| **Cart & Wishlist** | `/api/cart` (`GET`, `POST`, `PATCH`, `DELETE` — `withAuth`), `/api/wishlist` |
| **Orders & Coupons** | `/api/orders` (`GET` paginated, `POST` transactional w/ stock check & `InventoryLog`), `/api/orders/[id]`, `/api/coupons`, `/api/coupons/[id]` |
| **Users & Addresses** | `/api/users`, `/api/users/[id]`, `/api/users/[id]/addresses`, `/api/users/[id]/addresses/[addressId]` |
| **Community & Ops** | `/api/reviews`, `/api/subscribe`, `/api/dashboard/stats` |

**Auth pattern:**
- NextAuth uses **JWT session strategy** (`backend/src/lib/auth.js`).
- `authorize()` and `POST /api/auth/login` both **enforce `user.emailVerified`**.
- **Inconsistent wrappers across routes:** Newer routes (`/api/cart`) use `withAuth` / `withAdminAuth` from `src/lib/withAuth.js` and `handleApiError` from `src/lib/errorHandler.js`. Older routes (`/api/orders`, `/api/settings/homepage`, `/api/products/bulk`) still call `getServerSession(authOptions)` directly. Prefer `withAuth` / `withAdminAuth` + `handleApiError` for new or refactored routes.

---

## 6. Real-Time Support Chat (`Socket.io`)

Despite `.kiro/specs/chat-support-supabase/`, the **live implementation uses Socket.io + Prisma** (`ChatSession`, `ChatMessage`) inside `backend/server.js`.

- **Client widget:** `frontend/src/components/SupportChatWindow.js` (`@chatscope/chat-ui-kit-react`, `socket.io-client`)
  - Persists visitor ID in `localStorage` under `support-session-id` (`support_<uuid>`).
  - Connects to `NEXT_PUBLIC_SUPPORT_SOCKET_URL` or defaults to `http://<hostname>:3001`.
- **Admin UI:** `frontend/src/app/admin/support/page.js`
- **Socket events (`backend/server.js`):**
  - Client → Server: `join_admin` (`{ token }`), `register_user` (`{ sessionId, userId }`), `user_send_message` (`{ sessionId, text }`), `admin_send_reply` (`{ sessionId, text }`), `close_session` (`{ sessionId, token }`)
  - Server → Client: `all_sessions`, `closed_sessions`, `session_history`, `session_updated`, `receive_message`, `session_closed`, `session_closed_ack`, `rate_limited`, `auth_error`
- **Safeguards:** `MAX_MSG_LENGTH = 2000`, rate limit `10` messages per `10s` per socket, optional `ADMIN_SOCKET_TOKEN`.

---

## 7. Frontend State & Key Patterns

- **Provider nesting order (`frontend/src/app/layout.js`):**
  `StyledJsxRegistry` → `Providers` (NextAuth `SessionProvider`) → `LanguageProvider` → `UIProvider` → `UserProvider` → `WishlistProvider` → `BannerProvider` → `CartProvider` → `LayoutContent`.
- **Cart & Coupons (`CartContext.js`):**
  - Currently persisted in **`localStorage`** keyed by `cart_<user.id>` / `cart_guest` and `coupon_<user.id>` / `coupon_guest` (even though `backend/src/app/api/cart/route.js` exists in the backend!).
  - Tax is hardcoded at `8%` (`0.08`) on `(subtotal - discount)`. Delivery fee is `$0` above `$50` after discount, else `$4.99`.
- **API calls (`frontend/src/api/apiClient.js`):**
  - Endpoint resolution is centralized in `frontend/src/config/api.js`. Dev uses `http://localhost:3001/api`; production uses same-origin `/api` (server builds an absolute URL from `VERCEL_URL`) unless `NEXT_PUBLIC_API_URL` is set.
  - Next.js `rewrites()` in `frontend/next.config.mjs` proxies `/api/:path*` to `BACKEND_URL`; production builds fail fast if neither `BACKEND_URL` nor `NEXT_PUBLIC_API_URL` is set (no more baked-in localhost).
- **Admin route guard:** `frontend/src/app/admin/layout.js` checks `isAdmin()` client-side and redirects non-admins to `/`.

---

## 8. Environment Variables

### `backend/.env`
- `DATABASE_URL` — PostgreSQL connection string
- `DIRECT_URL` — Direct PostgreSQL URL (for Prisma/Supabase pooler setups)
- `NEXTAUTH_URL` — the **public frontend origin**, e.g. `http://localhost:3000` (auth is served through frontend rewrites)
- `ALLOWED_ORIGIN` — comma-separated origins, supports `https://*.vercel.app`
- `ADMIN_SOCKET_TOKEN` — required in production; empty rejects all admin socket events
- `BIND_HOSTNAME` — optional; replaces the PaaS-reserved `HOSTNAME`
- `NEXTAUTH_SECRET` — **Must match frontend `NEXTAUTH_SECRET`**
- `ALLOWED_ORIGIN` — CORS origin (default `http://localhost:3000`)
- `FRONTEND_URL` — Base URL used in verification/reset emails
- `RESEND_API_KEY` — Optional in dev (emails log to console if omitted)
- `EMAIL_FROM` — Sender address (default `onboarding@resend.dev`)
- `ADMIN_SOCKET_TOKEN` — Optional; if set, enforced on `join_admin` and `close_session`

### `frontend/.env.local`
- `NEXT_PUBLIC_API_URL` — local dev: `http://localhost:3001/api`; leave unset in production when using rewrites
- `BACKEND_URL` — production backend origin used by rewrites (build-time); e.g. `https://baksho-backend.onrender.com`
- `NEXT_PUBLIC_SUPPORT_SOCKET_URL` — public backend socket origin (`wss://...` in production)
- `NEXT_PUBLIC_ADMIN_SOCKET_TOKEN` — admin socket token used by the admin UI
- `NEXTAUTH_URL` — e.g. `http://localhost:3000`
- `NEXTAUTH_SECRET` — **Must match backend `NEXTAUTH_SECRET`**
- See `frontend/.env.example` and `backend/.env.example` for full templates.

---

## 9. Known Gotchas, Bugs & Tech Debt

1. **RESOLVED — admin order detail route:** the directory is now `frontend/src/app/admin/orders/[id]/page.js`. The old `%5Bid%5D` claim was stale.
2. **RESOLVED — backend port/hostname:** `backend/server.js` uses `parseInt(process.env.PORT || "3001", 10)` and `BIND_HOSTNAME` (the PaaS-reserved `HOSTNAME` is no longer reused).
3. **Cart split-brain:** `CartContext.js` stores cart in `localStorage`, while `backend/src/app/api/cart/route.js` provides a DB-backed cart API that isn't synced yet.
4. **RESOLVED — Socket.io CORS/admin auth:** `ALLOWED_ORIGIN` accepts comma-separated origins and `https://*.vercel.app` patterns; all admin socket events require `ADMIN_SOCKET_TOKEN` in production (empty token rejects them).
5. **RESOLVED — Prisma singleton:** both `backend/server.js` and `backend/src/lib/prisma.js` cache the client on `globalThis`, so one pool is shared. Production builds call `prisma generate` via `npm run build`.
6. **Cart PATCH/DELETE ownership:** In `backend/src/app/api/cart/route.js`, `PATCH` and `DELETE ?itemId=...` delete/update `cartItem` by `id` without verifying the item belongs to `req.session.user.id`'s cart.
7. **Orders POST trusts client totals:** `backend/src/app/api/orders/route.js` accepts `subtotal`, `tax`, `deliveryFee`, `total`, and `item.price` from the request body instead of recomputing from DB prices and applying coupons server-side.
8. **Case-sensitive filename:** `frontend/src/app/Favicon.ico` uses a capital `F`.
9. **Outdated root docs:** `README.md` and `ARCHITECTURE.md` reflect an earlier v1 snapshot (19 endpoints, 8 models, Prisma 7.4.0). Do not copy stats from them without verifying.

---

## 10. Current Git & Handoff State

- **Latest commit:** `d682218` — `feat: add HeroBanner component with grocery store styling and animations`
- **Recent commits:**
  - `a223aeb` — frontend support chat system (Socket.io) + review display components
  - `bb647e4` — admin dashboard layout, user auth API routes, support features
  - `8d6fbb4` — admin dashboard & project config
  - `c738d69` — core backend API routes, Prisma schema, auth middleware
- **Uncommitted working tree changes:**
  - `M frontend/src/components/HeroBanner.js` — 1-line indentation fix on `displayImage` (safe to commit or discard).
- **Demo credentials (from seed/README):**
  - Customer: `demo@example.com` / `password123`
  - Admin: `admin@example.com` / `admin123`

---

## 11. Rules for Agents Working in This Repo

1. **JavaScript, not TypeScript:** All source files are `.js` / `.mjs`. Keep new files consistent with the codebase unless a TS migration is explicitly requested.
2. **Use `backend/server.js` for backend dev/start:** Do **not** run `next dev` inside `backend/` — Socket.io will not start.
3. **Never touch `frontend/.env.local` or `backend/.env` secrets in commits.**
4. **Prisma changes:** Always edit `backend/prisma/schema.prisma`, keep `ProductVariant` as the source of price/stock, and run `npx prisma generate` / `npm run db:push` from `backend/`.
5. **Security on new API routes:** Wrap with `withAuth` or `withAdminAuth` (`src/lib/withAuth.js`), validate input with Zod (`src/lib/validations.js`), and return errors via `handleApiError` (`src/lib/errorHandler.js`).
6. **Verify before finishing:** Run `npm run lint` and relevant Playwright tests, and check `GET /api/health` when backend changes touch DB or startup.
