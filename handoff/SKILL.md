---
name: baksho-ecommerce
description: Operational runbooks, architecture conventions, and handoff recipes for working on the Baksho full-stack Next.js e-commerce repository (frontend, backend + Socket.io, Prisma/PostgreSQL, admin CMS, auth, and testing).
---

# SKILL.md — Baksho E-Commerce Operational Playbook

Use this skill alongside [AGENTS.md](./AGENTS.md) whenever developing, debugging, refactoring, or handing off work in `e:\ecommerce-site01`.

---

## 1. Local Startup & Health Check

### Option A: Manual (Recommended for development)
1. **Backend (Port 3001 — includes Socket.io):**
   ```powershell
   cd backend
   npm install
   npm run db:push
   npm run db:seed   # optional: seeds demo users/catalog
   npm run dev       # runs: cross-env NODE_OPTIONS=--max-old-space-size=4096 node server.js
   ```
   > **Never** use `npx next dev` in `backend/` — it skips `server.js`, breaking real-time chat support.

2. **Frontend (Port 3000):**
   ```powershell
   cd frontend
   npm install
   npm run dev       # runs: cross-env NODE_OPTIONS=--max-old-space-size=4096 next dev -p 3000 --turbo
   ```

3. **Verify:**
   - Health endpoint: `GET http://localhost:3001/api/health` → expect `{"status":"ok","db":"connected",...}`
   - Frontend: `http://localhost:3000`
   - Prisma Studio: `cd backend; npx prisma studio`

### Option B: Docker Compose
```powershell
docker compose up --build
```
Starts `baksho_db` (`5432`), `baksho_backend` (`3001`), and `baksho_frontend` (`3000`). Ensure `NEXTAUTH_SECRET` is set in your shell or `.env` for compose.

---

## 2. Adding or Modifying a Backend API Route

Follow the newer standardized pattern (as seen in `backend/src/app/api/cart/route.js`):

1. **Location:** `backend/src/app/api/<resource>/route.js` (or `[id]/route.js`).
2. **Auth:** Wrap with `withAuth` or `withAdminAuth` from `@/lib/withAuth`. Access the session via `req.session`.
3. **Validation:** Define/reuse Zod schemas in `backend/src/lib/validations.js` and parse request JSON with `.parse()`.
4. **Errors:** Wrap handler body in `try/catch` and return `handleApiError(error, "<Context>")` from `@/lib/errorHandler`.
5. **Logging:** Use `logger` from `@/lib/logger` (avoid raw `console.error` in new routes).
6. **Frontend Client:** Add matching methods in `frontend/src/api/<domain>.api.js` using `apiClient` from `@/api/apiClient.js` (keeps `credentials: 'include'` and consistent error parsing).

### Minimal Route Template
```javascript
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { withAuth } from "@/lib/withAuth";
import { handleApiError } from "@/lib/errorHandler";

export const GET = withAuth(async function GET(req) {
  try {
    const userId = req.session.user.id;
    const data = await prisma.example.findMany({ where: { userId } });
    return NextResponse.json({ data });
  } catch (error) {
    return handleApiError(error, "Example GET");
  }
});
```

---

## 3. Working with Prisma & Database Schema

1. Edit `backend/prisma/schema.prisma`.
2. From `backend/`:
   ```powershell
   npx prisma generate
   npm run db:push
   ```
3. **Key modeling rules:**
   - Prices, `originalPrice`, `stock`, and `sku` live on **`ProductVariant`**, never on `Product`.
   - `OrderItem` links to `variantId`, and stock changes should be recorded in **`InventoryLog`** inside `prisma.$transaction(...)` (see `backend/src/app/api/orders/route.js`).
   - Homepage CMS uses `Setting` records with `group: 'homepage'` (`GET/PUT /api/settings/homepage`).
   - Avoid `npm run db:reset` on shared/remote databases — it runs `prisma migrate reset --force` and wipes data.
4. **Backup helper:** `node backend/prisma/backup-data.js` writes data snapshots to `backend/prisma/backup.json`.

---

## 4. Bulk Product CSV Import

Endpoint: `POST /api/products/bulk` (Admin only, `multipart/form-data` with field `file`).

Expected CSV header (reference: `sample_products.csv`):
```text
name,slug,description,categorySlug,variantName,price,originalPrice,stock,sku,imageUrls
```
- `categorySlug` is lowercased and matched against existing `Category.slug` rows.
- `imageUrls` supports multiple URLs separated by `;`.
- Each row is validated with `productSchema` and inserted inside its own Prisma transaction.

---

## 5. Auth & Email Flows

- **NextAuth config:** `backend/src/lib/auth.js` (Credentials provider, JWT strategy).
- **Email verification is enforced** in both `auth.js` (`authorize()`) and `POST /api/auth/login`.
- **Shared secret:** `NEXTAUTH_SECRET` **must** match between `backend/.env` and `frontend/.env.local`.
- **Resend emails (`backend/src/lib/mail.js`):**
  - When `RESEND_API_KEY` is unset, verification and password reset links are printed to the backend console with `[mail]` prefix — use those links to test locally.
- **Role checks:** `session.user.role` is `"CUSTOMER"` or `"ADMIN"`.

---

## 6. Real-Time Chat Support (Socket.io)

- **Server:** `backend/server.js` (stores sessions/messages in Prisma `ChatSession` and `ChatMessage`).
- **Customer UI:** `frontend/src/components/SupportChatWindow.js`
  - Uses `localStorage['support-session-id']` (`support_<uuid>`).
  - Connects to `NEXT_PUBLIC_SUPPORT_SOCKET_URL` or `http://<window.location.hostname>:3001`.
- **Admin UI:** `frontend/src/app/admin/support/page.js`.
- **When modifying events:** Keep event names synchronized across all three files:
  - `join_admin`, `register_user`, `user_send_message`, `admin_send_reply`, `close_session`
  - `all_sessions`, `closed_sessions`, `session_history`, `session_updated`, `receive_message`, `session_closed`, `session_closed_ack`, `rate_limited`, `auth_error`
- **Security note:** If touching `server.js`, consider checking `ADMIN_TOKEN` in `admin_send_reply`, restricting Socket.io CORS `origin` to `ALLOWED_ORIGIN`, and honoring `process.env.PORT`.

---

## 7. Frontend Conventions & Admin Pages

- **Global providers:** Mounted in `frontend/src/app/layout.js`. Add new contexts inside the existing stack carefully to avoid circular hooks (`CartContext` depends on `UserContext`).
- **Styling:** Tailwind CSS v4 + global styles in `src/app/globals.css`, `src/styles/components.css`, `src/styles/animations.css`. Brand primary color is `#003B4A`.
- **Translations:** Add UI copy keys to `frontend/src/data/translations.js` and read via `useLanguage()`.
- **Admin navigation:** Sidebar links are defined in `frontend/src/app/admin/layout.js`.
- **Image domains:** Add new external image hosts to `images.remotePatterns` in `frontend/next.config.mjs` (currently `images.unsplash.com`, `images.pexels.com`).

---

## 8. Testing & Linting Checklist

Run from the relevant app directory (`backend/` or `frontend/`):

```powershell
# Lint
npm run lint

# Production build check
npm run build

# Playwright E2E / API tests
npm run test:playwright
```

- Backend tests live in `backend/tests/api.spec.js`.
- Frontend tests live in `frontend/tests/home.spec.js`.

---

## 9. High-Value Cleanup / Next-Task Backlog

If asked "what should we fix next?", prioritize from this verified list (details in [AGENTS.md](./AGENTS.md#9-known-gotchas-bugs--tech-debt)):

1. Fix literal folder name `frontend/src/app/admin/orders/%5Bid%5D/page.js` → `[id]/page.js`.
2. Recompute order totals, coupon discounts, and prices server-side in `POST /api/orders`.
3. Enforce cart item ownership in `PATCH` and `DELETE` handlers of `backend/src/app/api/cart/route.js`.
4. RESOLVED: backend uses `PORT`/`BIND_HOSTNAME`, shares the `globalThis` Prisma singleton, supports comma-separated/wildcard CORS origins, and requires `ADMIN_SOCKET_TOKEN` on all admin socket events in production.
5. Sync `CartContext.js` with `/api/cart` for logged-in users (merge guest cart on login).
6. Standardize older API routes to use `withAuth` / `withAdminAuth` and `handleApiError`.
7. Update or remove outdated claims in `README.md` and `ARCHITECTURE.md`.
8. Check/commit the 1-line indentation diff in `frontend/src/components/HeroBanner.js`.
