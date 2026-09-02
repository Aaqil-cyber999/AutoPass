# API Documentation

Base URL: `http://localhost:3001/api` (dev)

All requests/responses are JSON. Authentication uses `Authorization: Bearer <JWT>`.

---

## Authentication

### POST /auth/register

Creates an account (via Supabase Auth) and returns a JWT.

```json
{
  "email": "kamal@example.com",
  "password": "secret123",
  "full_name": "Kamal Perera",
  "phone": "+94771234567",
  "role": "GARAGE_OWNER" | "CUSTOMER"
}
```

**201** → `{ token, user }` · **409** duplicate email · **400** validation

### POST /auth/login

```json
{ "email": "kamal@example.com", "password": "secret123" }
```

**200** → `{ token, user: { id, email, full_name, role, garage_id? } }`

### GET /auth/me

Requires auth. Returns the current user profile plus their garage link.

---

## Vehicles

### GET /vehicles/by-public/:publicId

Public. Resolves a QR public ID (e.g. `8F29K4X8`) to the full vehicle page payload:

```json
{
  "vehicle": { "id", "public_id", "registration_number", "make", "model", "year", "current_mileage" },
  "qr_tag": { "id", "vehicle_id", "status" },
  "service_history": [ { "id", "mileage", "service_items", "garage_name", "verification_status", ... } ],
  "primary_owner_id": null
}
```

**404** → "Vehicle not found"

### POST /vehicles

Auth: `GARAGE_OWNER`, `GARAGE_STAFF`, `ADMIN`.

```json
{
  "registration_number": "WP CAB-1234",
  "make": "Toyota",
  "model": "Aqua",
  "year": 2018,
  "current_mileage": 86420
}
```

**201** → `{ vehicle, qr_tag }` · **409** → already registered

### GET /vehicles/search?q=wp+cab

Auth required. Searches by registration number or public ID.

### GET /vehicles/:id

Auth required. `{ vehicle, qr_tag, next_service }`

### PATCH /vehicles/:id/mileage

Auth: garage/admin. `{ "mileage": 90000 }`

### GET /vehicles/garage/:garageId

Auth required. Vehicles ever serviced by the garage.

---

## Service Records

### GET /service-records/vehicle/:vehicleId

Public. `{ records: [...] }` with `garage_name` and `garage_verified` resolved.

### POST /service-records/vehicle/:vehicleId

Auth: garage/admin. Creates a **verified** (or pending) garage record.

```json
{
  "mileage": 86420,
  "service_items": ["oil", "filter"],
  "notes": "optional",
  "next_service_mileage": 91000,
  "next_service_date": "2026-12-01T00:00:00Z"
}
```

Also updates vehicle mileage and the reminder row. `verification_status` = `VERIFIED_GARAGE` only for verified garages, else `PENDING`.

### POST /service-records/vehicle/:vehicleId/customer

Auth required. Creates a `CUSTOMER_REPORTED` record.

```json
{
  "mileage": 88100,
  "service_items": ["brake"],
  "garage_name": "Local mechanic",
  "service_date": "2026-09-20"
}
```

### POST /service-records/:id/correction-request

Auth required. `{ "reason": "wrong mileage" }` → queues an immutable audit trail request.

---

## QR Codes

### GET /qr/:vehicleId/qr

Public. Returns `{ qr_url (data-URL), vehicle_url, public_id }`. The QR encodes only the vehicle public page URL.

### GET /qr/:vehicleId/tag

Auth required. Returns the current `qr_tags` row.

### POST /qr/:vehicleId/replace

Auth: garage owner/admin. Deactivates the active tag and creates a fresh `ACTIVE` tag for the same vehicle. History is untouched.

---

## Garages

### POST /garages/register

Auth required. Creates garage with status `PENDING` and links the caller as `GARAGE_OWNER`.

### GET /garages/my/garage

Auth required. Returns the caller's garage and role.

### GET /garages/:id/stats

Auth required. `{ total_vehicles, services_today, upcoming_services, recent_vehicles }`

### GET /garages/:id

Public. Garage info.

---

## Admin (ADMIN role only)

### GET /admin/stats

Platform totals: vehicles, garages, services, active QR codes, verified garages, customer reports.

### GET /admin/garages?status=&search=&page=&limit=

Garage list with vehicle and service counts.

### PATCH /admin/garages/:id/status

`{ "status": "VERIFIED" | "SUSPENDED" | "PENDING" }`

### GET /admin/vehicles?search=&page=

Vehicle list with resolved QR status.

### GET /admin/services?verification_status=&page=

Service records joined with vehicle + garage names.

### GET /admin/corrections?status=PENDING

Correction request queue.

### PATCH /admin/corrections/:id

`{ "status": "APPROVED" | "REJECTED" }` — records the resolving admin and timestamp.

---

## Error responses

All errors return a single friendly message:

```json
{ "error": "Vehicle not found" }
```

Never leak raw DB errors to clients.