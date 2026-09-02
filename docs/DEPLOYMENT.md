# Deployment Guide

## Overview

- **Frontend** → Vercel (static React SPA)
- **Backend** → Railway / Render / Fly.io (Node.js)
- **Database + Auth + Storage** → Supabase

---

## 1. Supabase (one-time setup)

1. Create a project → gets you `Project URL`, `anon key`, `service_role key`.
2. **SQL Editor** → run `backend/supabase/migrations/0001_schema.sql`.
3. Disable "Confirm email" for rapid demo signup, or leave enabled for production.
4. (Future) Create a Storage bucket `vehicle-evidence` for receipt photos.

---

## 2. Frontend → Vercel

1. Push the repo to GitHub.
2. In Vercel: **New Project → Import** the repo.
3. Root directory: `frontend`
4. Build command: `npm install && npm run build`
5. Output directory: `dist`
6. Env vars:
   - `VITE_API_BASE` → your backend URL, e.g. `https://api.vsp.lk/api`

The URL that appears in your QR codes is set by the backend `BASE_URL` (see below).

> SPA routing: Vercel's default `builds`/routing handles client-side routes automatically; add `rewrites` → `{ "source": "/(.*)", "destination": "/index.html" }` if needed.

---

## 3. Backend → Railway (example)

1. In Railway: **New Project → Deploy from GitHub** → root directory `backend`.
2. Settings:
   - Start command: `npm install && npm run build && npm start`
   - or use Dockerfile (below)
3. Env vars:

   ```
   SUPABASE_URL=...
   SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   JWT_SECRET=<long random string>
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend.vercel.app
   BASE_URL=https://your-frontend.vercel.app
   PORT=3000
   ```

> **Important**: `BASE_URL` is what gets baked into each QR code. Set it to the **public frontend URL** (the page people land on after scanning). If you change it after printing stickers, old stickers keep working because QR only stores the public ID path.

### Optional Dockerfile (`backend/Dockerfile`)

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

---

## 4. Render / Fly.io (alternatives)

- **Render**: Web Service → repo → root `backend`, start command `npm start`, build `npm run build`.
- **Fly.io**: `fly launch` in `backend/`, add the same env vars via `fly secrets set`.

---

## 5. After deploying

1. Register demo/admin accounts.
2. Run the seed: `cd backend && npm run db:seed` (against the production Supabase).
3. Verify: scan a test QR → vehicle page opens → garage adds a service → it appears as 🟢.

---

## 6. Production hardening checklist

- [ ] Use a strong, unique `JWT_SECRET`.
- [ ] Never commit `.env` (git-ignored).
- [ ] Restrict Supabase service_role key to server-side only.
- [ ] Enable email confirmation for real users.
- [ ] Set CORS to your exact frontend origin.
- [ ] Review/relax RLS policies as the product grows.
- [ ] Add image upload validation + size limits before enabling evidence photos.