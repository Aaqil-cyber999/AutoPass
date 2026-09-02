# 🚗 Digital Vehicle Service Passport (VSP)

**One QR. One vehicle. One complete service history.**

A production-quality MVP for a Sri Lankan startup. Every vehicle gets a unique physical QR sticker. The QR identifies the vehicle and opens its digital service history. Independent garages add service records to the same vehicle over its lifetime.

Built for **small and village-level garages in Sri Lanka** — extremely simple, fast, mobile-first, multilingual (සිංහල / தமிழ் / English), and requiring minimal typing.

---

## The Flow

```
QR → Vehicle → Service History → Add Service
```

A mechanic scans a QR and records a service in **~20–30 seconds**.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React + TypeScript + Vite + Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL / Supabase |
| Auth | Supabase Auth (JWT-issued by the API) |
| Storage | Supabase Storage (future: receipts/photos) |
| QR | `qrcode` (generation) + native `BarcodeDetector` (scanning) |
| PWA | Service worker + manifest |

---

## Project Structure

```
garage-system/
├── backend/                  # Express API
│   ├── src/
│   │   ├── index.ts          # Server entry
│   │   ├── db/
│   │   │   ├── client.ts     # Supabase admin client
│   │   │   ├── migrate.ts    # Migration helper
│   │   │   ├── seed.ts       # Demo data seed
│   │   │   └── seed_data.ts  # Demo dataset
│   │   ├── middleware/
│   │   │   ├── auth.ts       # JWT auth + RBAC
│   │   │   └── errorHandler.ts
│   │   ├── routes/
│   │   │   ├── auth.ts       # register / login / me
│   │   │   ├── vehicles.ts   # vehicle CRUD + search
│   │   │   ├── services.ts   # service records + corrections
│   │   │   ├── qr.ts         # QR generation + tag replace
│   │   │   ├── garage.ts     # garage registration + stats
│   │   │   └── admin.ts      # admin dashboard APIs
│   │   └── utils/helpers.ts  # public_id + audit log
│   └── supabase/
│       ├── migrations/0001_schema.sql   # ✅ Run in Supabase SQL Editor
│       └── seed/
├── frontend/                 # React SPA
│   ├── src/
│   │   ├── pages/            # Landing, Vehicle, Scan, AddService, Admin…
│   │   ├── i18n/             # en/si/ta translations
│   │   ├── contexts/         # Auth context
│   │   ├── lib/api.ts        # API client
│   │   └── components/       # Shared UI
│   └── public/
│       ├── manifest.json     # PWA manifest
│       └── service-worker.js # PWA offline shell
└── shared/types.ts           # Shared TypeScript types
```

---

## Quick Start

### 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the full contents of `backend/supabase/migrations/0001_schema.sql`.
3. Get your **Project URL**, **anon key**, and **service role key** from **Settings → API**.

### 2. Backend

```bash
cd backend
cp .env.example .env        # then fill in your Supabase keys + JWT secret
npm install
npm run dev                 # http://localhost:3001
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env        # BASE_URL for QR links (defaults to localhost:5173)
npm install
npm run dev                 # http://localhost:5173
```

> During development, Vite proxies `/api/*` to `localhost:3001` automatically.

### 4. (Optional) Demo data

```bash
# 1. Create demo accounts through the app's register page:
#    admin@vsp.lk, abc.garage@example.com, kandy.garage@example.com,
#    city.motors@example.com, lanka.auto@example.com,
#    owner1@example.com, owner2@example.com, owner3@example.com

# 2. Then seed vehicles/services linked to those accounts:
cd backend && npm run db:seed
```

---

## Demo Credentials

| Role | Email |
|---|---|
| Admin | `admin@vsp.lk` |
| Garage (ABC Auto Service) | `abc.garage@example.com` |
| Garage (Kandy Auto Care) | `kandy.garage@example.com` |
| Customer | `owner1@example.com` |

Use any password ≥ 6 characters when registering.

---

## Core Features

- **QR → Vehicle**: random 8-char public ID (`VSP-8F29K4X8` style), no sequential IDs.
- **Verified garage services** 🟢 vs **customer-reported services** 🟡 (clearly distinguished).
- **Immutable history**: no delete; corrections via *Report Error* flow with audit trail.
- **Vehicle-centric**: the vehicle ID is permanent — garages and owners change around it.
- **Minimal typing**: big buttons, checkbox chips, number keypads, one primary action per screen.
- **Multilingual**: Sinhala, Tamil, English — persisted in `localStorage`.
- **QR sticker printing**: printable sticker + 4-up A4 layouts.
- **Garage dashboard**: scan / register / search, today's services, upcoming services.
- **Admin dashboard**: stats, verify garages, list vehicles & services.
- **PWA**: installable, offline shell, works in mobile Chrome.
- **Low-bandwidth friendly**: lightweight pages, no heavy animations.

---

## API Overview

All routes under `/api`. Authenticated routes use `Authorization: Bearer <JWT>`.

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | public | Create account |
| POST | `/auth/login` | public | Login → JWT |
| GET | `/auth/me` | authed | Current user + garage |
| GET | `/vehicles/by-public/:id` | public | Vehicle page data by QR |
| POST | `/vehicles` | garage/admin | Register vehicle + QR |
| GET | `/vehicles/search?q=` | authed | Search vehicles |
| GET | `/vehicles/:id` | authed | Vehicle detail + next service |
| PATCH | `/vehicles/:id/mileage` | garage/admin | Update mileage |
| GET | `/vehicles/garage/:garageId` | authed | Garage's vehicles |
| GET | `/service-records/vehicle/:id` | public | Service history |
| POST | `/service-records/vehicle/:id` | garage/admin | Add verified record |
| POST | `/service-records/vehicle/:id/customer` | authed | Add customer report |
| POST | `/service-records/:id/correction-request` | authed | Report error |
| GET | `/qr/:vehicleId/qr` | public | QR data-URL |
| GET | `/qr/:vehicleId/tag` | authed | QR tag info |
| POST | `/qr/:vehicleId/replace` | garage/admin | Replace sticker |
| POST | `/garages/register` | authed | Register garage |
| GET | `/garages/my/garage` | authed | My garage |
| GET | `/garages/:id/stats` | authed | Garage dashboard stats |
| GET | `/admin/stats` | admin | Platform stats |
| GET | `/admin/garages` | admin | Garage list |
| PATCH | `/admin/garages/:id/status` | admin | Verify/suspend |
| GET | `/admin/vehicles` | admin | Vehicle list |
| GET | `/admin/services` | admin | Service list |
| GET | `/admin/corrections` | admin | Correction requests |
| PATCH | `/admin/corrections/:id` | admin | Resolve correction |

Full API doc: `docs/API.md`

---

## Environment Variables

### Backend (`backend/.env`)

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET=long-random-string
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
BASE_URL=http://localhost:5173     # used when encoding QR links
```

### Frontend (`frontend/.env`)

```
VITE_API_BASE=/api                 # or full URL when not proxied
```

---

## Deployment

See `docs/DEPLOYMENT.md` for:

- Vercel (frontend)
- Railway / Render / Fly.io (backend)
- Supabase (database, auth, storage)

---

## Security Notes

- No sequential public vehicle IDs — random 8-char tokens.
- QR contains only `/vehicle/<public_id>` — no owner info (phone, address, email, passwords).
- Server-side validation with Zod on every route.
- Role-based access control (`ADMIN`, `GARAGE_OWNER`, `GARAGE_STAFF`, `CUSTOMER`).
- Rate limiting on `/api/*`.
- Audit log written for vehicle creation, services, and QR replacements.
- Service records are immutable — corrections go through an approval flow.
- RLS enabled on all tables in the provided schema.

---

## Future Roadmap

- Ownership transfer (schema already supports `vehicle_owners`)
- Reminder notifications (WhatsApp / SMS / email)
- Receipt/invoice photo uploads via Supabase Storage
- Offline queue with local-first sync
- Privacy tiers (PUBLIC / OWNER_ONLY / GARAGE_APPROVED)
- Subscriptions (FREE / GARAGE_PRO / BUSINESS)

---

Built as a working full-stack MVP — real auth, real PostgreSQL, real QR codes, real service history.