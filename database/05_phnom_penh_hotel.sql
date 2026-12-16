-- ============================================================
-- Srok Khmer Explorer - Adds a mid-range Phnom Penh hotel (run AFTER 04_lodging_types.sql)
-- Approximate "from" rate: verify the name and price before launch.
-- ============================================================
WHENEVER SQLERROR CONTINUE NONE
ALTER SESSION SET CONTAINER = XEPDB1;
ALTER SESSION SET CURRENT_SCHEMA = SROK;
SET DEFINE OFF

INSERT INTO hotels (province_id, name, budget_tier, nightly_usd, lodging_type, description)
VALUES ((SELECT id FROM provinces WHERE slug = 'phnom-penh'), 'Palace Gate Hotel & Resort', 'comfort', 70, 'hotel',
  'Comfortable hotel with a pool close to the Royal Palace and the riverside, easy to reach by tuk-tuk.');

COMMIT;
