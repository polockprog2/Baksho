# DEPLOYMENT.md — Baksho deployment handoff

> **Last Updated:** 2026-12-19
> **Companion docs:** [AGENTS.md](./AGENTS.md) (architecture/brain), [SKILL.md](./SKILL.md) (runbooks)
> **Purpose:** Exact state of the deployment fixes, the required Vercel configuration, and what remains.

---

## 1. Architecture (important constraint)

| Component | Where it must run | Why |
| --- | --- | --- |
| Frontend (`frontend/`) | Vercel | Static + server-rendered Next.js app |
| Backend (`backend/`) | **Long-running host** (Render/Railway/EC2/Docker) | Custom HTTP server + Socket.io; cannot run on Vercel serverless |
| Database | PostgreSQL (Supabase or managed) | Prisma schema is the source of truth |

`localhost:3001` only exists in local development. On Vercel it points at the function itself and produces `ECONNREFUSED 127.0.0.1:3001`.

---

## 2. What was fixed (working tree changes)

**Frontend API routing**
- `src/config/api.js` — single source of endpoint resolution:
  - Dev: `http://localhost:3001/api`
  - Prod: same-origin `/api`; on the server an absolute `https://<VERCEL_URL>/api` (Node `fetch` cannot resolve relative URLs)
  - Socket URL from `NEXT_PUBLIC_SUPPORT_SOCKET_URL` with an HTTPS-safe production fallback
- `src/api/apiClient.js`, `src/context/BannerContext.js`, `src/app/categories/page.js`, `src/app/products/[id]/page.js` — now use the shared config
- `next.config.mjs` — `/api/*` rewrites use `BACKEND_URL`; **production build throws** if neither `BACKEND_URL` nor `NEXT_PUBLIC_API_URL` is set, so a broken deploy can no longer succeed silently
- `src/components/SupportChatWindow.js`, `src/app/admin/support/page.js` — use shared `getSupportSocketUrl()`

**Backend**
- `server.js` — `ADMIN_SOCKET_TOKEN` is required in production (empty token rejects all admin socket events); CORS accepts comma-separated origins and `https://*.vercel.app`; uses `BIND_HOSTNAME` instead of the PaaS-reserved `HOSTNAME`; shares one Prisma client via `globalThis`
- `src/lib/prisma.js` — caches the client on `globalThis` in every environment (one pool)
- `src/middleware.js` — CORS echoes the matching request origin; supports the same wildcard patterns
- `package.json` — `build` runs `prisma generate && next build`; `engines.node >= 20.9.0`

**Docker / packaging**
- `docker-compose.yml` — frontend uses `http://backend:3001/api` and passes `BACKEND_URL` as a **build arg**; backend gets `ALLOWED_ORIGIN`, `ADMIN_SOCKET_TOKEN`; `NEXTAUTH_URL` points at the public frontend origin; frontend waits only for `service_started` (no DB-health deadlock)
- `frontend/Dockerfile` — accepts `BACKEND_URL` and `NEXT_PUBLIC_SUPPORT_SOCKET_URL` build args
- `.env.example` templates added in both apps, and `.gitignore` updated to allow them (`!.env.example`)

**Docs corrected**
- `README.md` troubleshooting, `handoff/AGENTS.md` (stale port/CORS/Prisma claims), `handoff/SKILL.md`

---

## 3. Required Vercel configuration (do this before the next deploy)

Set in **Vercel → Project Settings → Environment Variables**. These must be available **at build time** (Vercel applies them to builds by default; do not mark them runtime-only), then **redeploy**.

| Variable | Value / notes |
| --- | --- |
| `BACKEND_URL` | Public backend origin **without** `/api`, e.g. `https://baksho-backend.onrender.com`. Leave `NEXT_PUBLIC_API_URL` unset in this mode. |
| `NEXT_PUBLIC_API_URL` | Alternative to `BACKEND_URL`: `https://<backend>/api`. Direct cross-origin calls require backend CORS to allow the Vercel domain. |
| `NEXTAUTH_SECRET` | Must be **identical** to the backend value. Never commit it. |
| `NEXTAUTH_URL` | Public frontend origin, e.g. `https://baksho.vercel.app` |
| `NEXT_PUBLIC_SUPPORT_SOCKET_URL` | Public backend socket origin, e.g. `wss://baksho-backend.onrender.com` |
| `NEXT_PUBLIC_ADMIN_SOCKET_TOKEN` | Same token as backend `ADMIN_SOCKET_TOKEN` |

Backend runtime env (on the long-running host): `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_URL` (public frontend origin), `NEXTAUTH_SECRET`, `ALLOWED_ORIGIN`, `ADMIN_SOCKET_TOKEN`, `FRONTEND_URL`, `RESEND_API_KEY`, `EMAIL_FROM`, optional `BIND_HOSTNAME`.

Templates: `frontend/.env.example`, `backend/.env.example`.

---

## 4. Deploy checklist

1. Deploy backend first to a long-running host; run `npm run build` (generates Prisma client) and `npm start`.
2. Verify `GET /api/health` returns healthy.
3. Set the Vercel env vars above (build-time).
4. Redeploy frontend — the build will fail loudly if `BACKEND_URL`/`NEXT_PUBLIC_API_URL` is missing.
5. Confirm homepage renders products/categories and `localStorage` cart still works.
6. Confirm support chat connects over `wss://` and admin chat requires the token.

---

## 5. Verification already done

- `npm run build` (frontend) → passed.
- `npx next build` (backend) → passed.
- ESLint on all changed scripts → **0 errors** (warnings are pre-existing JSX-import false positives).
- `node --check` on backend files and `next.config.mjs` → passed.

**Local caveat:** `npm run build` in `backend/` currently fails at `prisma generate` with `EPERM` on the Prisma engine DLL because a backend dev server (`node server.js`) is still running and holds the file. Stop it before regenerating locally; this is not a code defect.

---

## 6. Remaining lower-priority items

- Next 16 deprecation warning: `backend/src/middleware.js` should eventually be renamed to the `proxy` convention.
- In-memory rate limiters (`backend/src/middleware.js`, `backend/server.js`) are per-process and won't be consistent across horizontally scaled backends — use a shared store if scaling out.
- No `vercel.json`; Vercel builds successfully without one, but the Root Directory must be set to `frontend/` in the dashboard if the project was imported from the repo root.
- The frontend `start` script is `next start` while `output: 'standalone'` is set; Docker uses the standalone server correctly. Align these if running the standalone bundle outside Vercel.
- CSV bulk upload parses in memory — fine on a long-running backend, would need limits if backend ever moves to serverless.

---

## 7. Golden rules

1. Never put real secrets in `.env.example` or commit `.env`/`.env.local`.
2. `NEXT_PUBLIC_*` values are baked into the client bundle — changing them requires a rebuild.
3. `BACKEND_URL` is read by `next.config.mjs` at **build** time, not runtime.
4. Admin socket access must never be open in production.
5. Verify with lint + both builds before finishing deployment work.
