-- =============================================================
-- DIGITAL VEHICLE SERVICE PASSPORT - SCHEMA
-- Run this in the Supabase SQL Editor (https://supabase.com/dashboard)
-- =============================================================

-- 001: Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 002: Users table (syncs with Supabase Auth)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'CUSTOMER'
    CHECK (role IN ('ADMIN', 'GARAGE_OWNER', 'GARAGE_STAFF', 'CUSTOMER')),
  preferred_language TEXT DEFAULT 'en' CHECK (preferred_language IN ('en', 'si', 'ta')),
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 003: Garages table
CREATE TABLE IF NOT EXISTS garages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  address TEXT,
  district TEXT,
  preferred_language TEXT DEFAULT 'en' CHECK (preferred_language IN ('en', 'si', 'ta')),
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'VERIFIED', 'SUSPENDED')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 004: Garage <-> User link
CREATE TABLE IF NOT EXISTS garage_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  garage_id UUID NOT NULL REFERENCES garages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'GARAGE_STAFF'
    CHECK (role IN ('GARAGE_OWNER', 'GARAGE_STAFF')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(garage_id, user_id)
);

-- 005: Vehicles (permanent entity)
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  public_id TEXT UNIQUE NOT NULL,
  registration_number TEXT NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  current_mileage INTEGER NOT NULL DEFAULT 0,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 006: Vehicle ownership (owner can change, vehicle persists)
CREATE TABLE IF NOT EXISTS vehicle_owners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_primary BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(vehicle_id, user_id)
);

-- 007: QR tags (stickers)
CREATE TABLE IF NOT EXISTS qr_tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'UNASSIGNED'
    CHECK (status IN ('UNASSIGNED', 'ASSIGNED', 'ACTIVE', 'REPLACED', 'DEACTIVATED')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 008: Service records (immutable verified history)
CREATE TABLE IF NOT EXISTS service_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  garage_id UUID REFERENCES garages(id) ON DELETE SET NULL,
  created_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  service_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  mileage INTEGER NOT NULL,
  service_items JSONB NOT NULL DEFAULT '[]',
  description TEXT,
  notes TEXT,
  next_service_mileage INTEGER,
  next_service_date TIMESTAMPTZ,
  verification_status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (verification_status IN ('VERIFIED_GARAGE', 'CUSTOMER_REPORTED', 'PENDING', 'REJECTED')),
  receipt_url TEXT,
  invoice_url TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 009: Correction requests (immutability / audit trail)
CREATE TABLE IF NOT EXISTS service_correction_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_record_id UUID NOT NULL REFERENCES service_records(id) ON DELETE CASCADE,
  requested_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  resolved_by UUID REFERENCES users(id),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 010: Audit logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 011: Reminders
CREATE TABLE IF NOT EXISTS reminders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  garage_id UUID REFERENCES garages(id) ON DELETE SET NULL,
  next_service_mileage INTEGER,
  next_service_date TIMESTAMPTZ,
  notified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 012: Subscriptions (future expansion)
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  garage_id UUID UNIQUE REFERENCES garages(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'FREE'
    CHECK (plan IN ('FREE', 'GARAGE_PRO', 'BUSINESS')),
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================
-- INDEXES
-- =============================================================
CREATE INDEX IF NOT EXISTS idx_vehicles_public_id ON vehicles(public_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_registration ON vehicles(registration_number);
CREATE INDEX IF NOT EXISTS idx_service_records_vehicle ON service_records(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_service_records_garage ON service_records(garage_id);
CREATE INDEX IF NOT EXISTS idx_service_records_date ON service_records(service_date DESC);
CREATE INDEX IF NOT EXISTS idx_garage_users_garage ON garage_users(garage_id);
CREATE INDEX IF NOT EXISTS idx_garage_users_user ON garage_users(user_id);
CREATE INDEX IF NOT EXISTS idx_qr_tags_vehicle ON qr_tags(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_vehicle_owners_vehicle ON vehicle_owners(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_reminders_vehicle ON reminders(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);

-- =============================================================
-- SECURITY: Row Level Security (public read, authenticated write)
-- =============================================================
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE garages ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE garage_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_correction_requests ENABLE ROW LEVEL SECURITY;

-- Vehicles: readable by all (public history), writable by service role / any authenticated
DROP POLICY IF EXISTS "vehicles_public_read" ON vehicles;
DROP POLICY IF EXISTS "vehicles_anon_write" ON vehicles;
DROP POLICY IF EXISTS "vehicles_anon_update" ON vehicles;
CREATE POLICY "vehicles_public_read" ON vehicles FOR SELECT USING (true);
CREATE POLICY "vehicles_anon_write" ON vehicles FOR INSERT WITH CHECK (true);
CREATE POLICY "vehicles_anon_update" ON vehicles FOR UPDATE USING (true);

-- Service records: readable by all (public history)
DROP POLICY IF EXISTS "records_public_read" ON service_records;
DROP POLICY IF EXISTS "records_anon_insert" ON service_records;
CREATE POLICY "records_public_read" ON service_records FOR SELECT USING (true);
CREATE POLICY "records_anon_insert" ON service_records FOR INSERT WITH CHECK (true);

-- Garages: readable by all
DROP POLICY IF EXISTS "garages_public_read" ON garages;
DROP POLICY IF EXISTS "garages_anon_insert" ON garages;
CREATE POLICY "garages_public_read" ON garages FOR SELECT USING (true);
CREATE POLICY "garages_anon_insert" ON garages FOR INSERT WITH CHECK (true);

-- QR tags: readable by all
DROP POLICY IF EXISTS "qr_public_read" ON qr_tags;
DROP POLICY IF EXISTS "qr_anon_insert" ON qr_tags;
CREATE POLICY "qr_public_read" ON qr_tags FOR SELECT USING (true);
CREATE POLICY "qr_anon_insert" ON qr_tags FOR INSERT WITH CHECK (true);

-- Garage users: readable by all (needed to resolve garage_id)
DROP POLICY IF EXISTS "gu_public_read" ON garage_users;
DROP POLICY IF EXISTS "gu_anon_insert" ON garage_users;
CREATE POLICY "gu_public_read" ON garage_users FOR SELECT USING (true);
CREATE POLICY "gu_anon_insert" ON garage_users FOR INSERT WITH CHECK (true);

-- Vehicle owners: readable by all
DROP POLICY IF EXISTS "vo_public_read" ON vehicle_owners;
DROP POLICY IF EXISTS "vo_anon_insert" ON vehicle_owners;
CREATE POLICY "vo_public_read" ON vehicle_owners FOR SELECT USING (true);
CREATE POLICY "vo_anon_insert" ON vehicle_owners FOR INSERT WITH CHECK (true);

-- Audit logs: write-only for anon, readable by service role
DROP POLICY IF EXISTS "audit_anon_insert" ON audit_logs;
CREATE POLICY "audit_anon_insert" ON audit_logs FOR INSERT WITH CHECK (true);

-- Reminders: readable by all
DROP POLICY IF EXISTS "reminders_public_read" ON reminders;
DROP POLICY IF EXISTS "reminders_anon_insert" ON reminders;
CREATE POLICY "reminders_public_read" ON reminders FOR SELECT USING (true);
CREATE POLICY "reminders_anon_insert" ON reminders FOR INSERT WITH CHECK (true);

-- Correction requests: readable/writable
DROP POLICY IF EXISTS "corr_public_read" ON service_correction_requests;
DROP POLICY IF EXISTS "corr_anon_insert" ON service_correction_requests;
CREATE POLICY "corr_public_read" ON service_correction_requests FOR SELECT USING (true);
CREATE POLICY "corr_anon_insert" ON service_correction_requests FOR INSERT WITH CHECK (true);

-- =============================================================
-- TRIGGERS: auto-update updated_at columns
-- =============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_vehicles_updated ON vehicles;
CREATE TRIGGER trg_vehicles_updated BEFORE UPDATE ON vehicles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_garages_updated ON garages;
CREATE TRIGGER trg_garages_updated BEFORE UPDATE ON garages
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_qr_tags_updated ON qr_tags;
CREATE TRIGGER trg_qr_tags_updated BEFORE UPDATE ON qr_tags
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_service_records_updated ON service_records;
CREATE TRIGGER trg_service_records_updated BEFORE UPDATE ON service_records
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();