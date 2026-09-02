-- =============================================================
-- 0002: BLANK PRE-PRINTED STICKERS (SIM-card model)
-- - qr_tags can exist without a vehicle (stock printed in advance)
-- - each qr_tag gets its own public_id (unique across the system)
-- - activation-created vehicles can have unknown make/year
-- =============================================================

-- Blank tags have no vehicle yet
ALTER TABLE qr_tags ALTER COLUMN vehicle_id DROP NOT NULL;

-- Each sticker needs its own identity
ALTER TABLE qr_tags ADD COLUMN IF NOT EXISTS public_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_qr_tags_public_id ON qr_tags(public_id);
CREATE INDEX IF NOT EXISTS idx_qr_tags_status ON qr_tags(status);

-- Backfill existing ACTIVE tags with their vehicle's public id so old stickers keep resolving
UPDATE qr_tags t
SET public_id = v.public_id
FROM vehicles v
WHERE t.vehicle_id = v.id
  AND t.public_id IS NULL
  AND t.status = 'ACTIVE';

-- Activation types only reg number + model + odometer; make/year unknown until admin fills later
ALTER TABLE vehicles ALTER COLUMN make DROP NOT NULL;
ALTER TABLE vehicles ALTER COLUMN year DROP NOT NULL;