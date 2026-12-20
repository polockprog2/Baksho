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

---

## 8. Railway setup status (2026-12-20)

**Account:** `samirislampolock18@gmail.com` · workspace `polockprog2's Projects`
**Project reused:** `sincere-beauty` (`01710af2-e9ad-4e40-87a4-8839ff190d4d`), environment `production`
**Services:** `Baksho` backend (`9f2aa1d1-19de-45e2-8efd-f5e149945847`), `Postgres` (`32b5e4ea-ac9d-4154-b14d-dff9feef8131`)
**Backend domain:** `https://baksho-production.up.railway.app` (target port corrected to `3001`)

Applied and verified:
- `DATABASE_URL` / `DIRECT_URL` now reference `${{Postgres.DATABASE_URL}}` (previously Supabase)
- `ALLOWED_ORIGIN=https://baksho.vercel.app,https://*.vercel.app`
- `FRONTEND_URL` / `NEXTAUTH_URL=https://baksho.vercel.app`
- `ADMIN_SOCKET_TOKEN` generated and set (value not recorded here)
- Stale `HOSTNAME` variable removed
- Service config: `buildCommand=npm run build`, `startCommand=npm start`; Dockerfile builder remains (the backend Dockerfile already runs `prisma generate && next build` and starts `node server.js`)

**BLOCKER:** the Railway trial has expired. `railway add --service frontend` and `railway redeploy --from-source` both fail with "Your trial has expired. Please select a plan to continue using Railway." Existing-service variable edits still work. No deployment was performed, so the backend is still not running.

**Next actions after upgrading the plan:**
1. Redeploy backend: `railway redeploy --service Baksho --from-source --yes`, then poll `railway deployment list --service Baksho --json` for `SUCCESS`.
2. Push the Prisma schema to the fresh Railway Postgres: `railway run --service Baksho npm run db:push` (the old Supabase database is no longer wired).
3. Add the frontend service: `railway add --service frontend --json`; set `source.repo=polockprog2/Baksho`, `source.branch=main`, `source.rootDirectory=/frontend`; set `BACKEND_URL=https://baksho-production.up.railway.app`, `NEXTAUTH_SECRET=${{Baksho.NEXTAUTH_SECRET}}`, `NEXTAUTH_URL=https://<frontend-domain>`, `NEXT_PUBLIC_SUPPORT_SOCKET_URL=wss://baksho-production.up.railway.app`, `NEXT_PUBLIC_ADMIN_SOCKET_TOKEN=${{Baksho.ADMIN_SOCKET_TOKEN}}`; add a domain; deploy.
4. Alternatively keep the frontend on Vercel and set `BACKEND_URL=https://baksho-production.up.railway.app` and `NEXT_PUBLIC_SUPPORT_SOCKET_URL=wss://baksho-production.up.railway.app` there.
5. Verify `GET https://baksho-production.up.railway.app/api/health`.

---

## 9. Zero-cost alternative when Railway trial has expired

Recommended free stack (no card required):

| Layer | Free host | Notes |
| --- | --- | --- |
| Frontend | Vercel (already deployed) | `baksho.vercel.app` |
| Backend | **Render free web service** | `render.yaml` at repo root; Node + WebSockets supported; 750 free instance-hours/month; spins down after 15 min idle and wakes on next request (~1 min cold start) |
| Database | Existing Supabase free Postgres | Reuse the original `DATABASE_URL`/`DIRECT_URL` from `backend/.env`; do NOT use Render's free Postgres (it expires 30 days after creation) |

Deploy steps:
1. Sign up at https://dashboard.render.com/register (GitHub login works).
2. Create a new **Blueprint** from repo `polockprog2/Baksho`; it will read `render.yaml`.
3. Fill the prompted secrets: `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL=https://baksho.vercel.app`, `ALLOWED_ORIGIN=https://baksho.vercel.app,https://*.vercel.app`, `ADMIN_SOCKET_TOKEN`, `FRONTEND_URL=https://baksho.vercel.app`, `RESEND_API_KEY` (optional).
4. Render gives a URL like `https://baksho-backend.onrender.com`. Verify `GET /api/health`.
5. In Vercel set `BACKEND_URL=https://baksho-backend.onrender.com` and `NEXT_PUBLIC_SUPPORT_SOCKET_URL=wss://baksho-backend.onrender.com`, then rebuild/redeploy.

Other free options considered: Railway Free ($0, permanent, but user opted out), Cloudflare Tunnel from an always-on local machine (free but not real hosting), Oracle Cloud Always Free VM (always-on but heavy setup), Neon free Postgres (database only). Koyeb no longer has a free plan.

### Render deployment — COMPLETED (2026-12-20)

- Render workspace: `Baksho` (`tea-d9letm7lk1mc738l8ls0`)
- Blueprint: `exs-dcjtokivcj2c73f4v2eg` from `polockprog2/Baksho` @ `main`, file `render.yaml`
- Backend service: `baksho-backend-3xq0` / `srv-dcjtp1mq1p3s738bt5ag`, plan `free`, region Singapore
- Backend URL: `https://baksho-backend-3xq0.onrender.com`
- Deploy `dep-dcjtq8ff3r2c7391stk0` (commit `60ee551`) is **live**
- `GET /api/health` → `{"status":"ok","db":"connected",...}`
- First deploy failed because `@tailwindcss/postcss` was a devDependency pruned by the production build; fixed by moving `@tailwindcss/postcss` and `tailwindcss` into `dependencies` and refreshing `package-lock.json`.

Vercel project `baksho` (linked from repo root; Root Directory `frontend`):
- Added production env vars: `BACKEND_URL`, `NEXTAUTH_URL=https://baksho.vercel.app`, `NEXTAUTH_SECRET` (matches backend), `NEXT_PUBLIC_SUPPORT_SOCKET_URL=wss://baksho-backend-3xq0.onrender.com`, `NEXT_PUBLIC_ADMIN_SOCKET_TOKEN` (matches Render `ADMIN_SOCKET_TOKEN`)
- `NEXT_PUBLIC_API_URL` is deliberately unset so production uses same-origin `/api` + rewrites
- Production deploy `dpl_GivbBcHmkd1JcDv5U1ggQKeYLbm2` is READY at `https://baksho.vercel.app`; homepage verified rendering live categories/trust data.

Note: Render free web services sleep after ~15 min idle and wake on the next request (~1 min cold start). An active WebSocket keeps the service awake.

Two stray Vercel projects were accidentally created while locating the right project: `frontend` and `ecommerce-site01`. Both were deleted with user approval.

### Final verification (2026-12-20)

Found and fixed a subtle SSR bug: `src/config/api.js` used `VERCEL_URL` (a protected preview deployment URL) for server-side API calls, so homepage SSR fetches failed with `[object Object]` even though the browser-side proxy worked. Fix: prefer `NEXT_PUBLIC_SITE_URL` (set to `https://baksho.vercel.app`) on the server; commit `d00d865`, auto-deployed to Vercel as `dpl_6dVAaJMw4A41qXmJytC81iBR1VBh`.

Verified working:
- Render service `baksho-backend-3xq0` is `not_suspended`, deploy `dep-dcjtq8ff3r2c7391stk0` is `live` (commit `60ee551`).
- `GET /api/health` → status ok, DB connected.
- Backend `/api/products`, `/api/categories`, `/api/settings/homepage`, `/api/reviews` all return live data.
- Frontend rewrite `https://baksho.vercel.app/api/products?limit=2` returns the same data (proxy works).
- WebSocket connect to `wss://baksho-backend-3xq0.onrender.com` succeeds.
- Vercel `ADMIN_SOCKET_TOKEN` matches Render's `ADMIN_SOCKET_TOKEN` (compared by hash, values never printed).
- Homepage SSR now renders products, categories, deals, featured items, new arrivals, and reviews.
- No new Vercel runtime errors or 5xx request records after the fix; no Render error/critical logs since 14:04 UTC.

All required Vercel env vars now include: `BACKEND_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPPORT_SOCKET_URL`, `NEXT_PUBLIC_ADMIN_SOCKET_TOKEN`.
