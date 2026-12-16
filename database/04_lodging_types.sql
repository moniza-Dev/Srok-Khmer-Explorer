-- ============================================================
-- Srok Khmer Explorer - Lodging types (run AFTER 03_hotels.sql)
-- Adds hotel / guesthouse / homestay / resort, fixes existing rows and adds
-- stays for provinces that have no hotels. Prices are APPROXIMATE "from"
-- rates: verify every row before launch.
-- ============================================================
WHENEVER SQLERROR CONTINUE NONE
ALTER SESSION SET CONTAINER = XEPDB1;
ALTER SESSION SET CURRENT_SCHEMA = SROK;
SET DEFINE OFF

ALTER TABLE hotels ADD (lodging_type VARCHAR2(12) DEFAULT 'hotel' NOT NULL);
ALTER TABLE hotels ADD CONSTRAINT hotels_type_chk
  CHECK (lodging_type IN ('hotel', 'guesthouse', 'homestay', 'resort'));

UPDATE hotels SET lodging_type = 'guesthouse'
 WHERE name IN ('Mad Monkey Phnom Penh', 'Mad Monkey Siem Reap', 'Mad Monkey Kampot', 'Nature Lodge', 'Les Manguiers');

INSERT INTO hotels (province_id, name, budget_tier, nightly_usd, lodging_type, description)
VALUES ((SELECT id FROM provinces WHERE slug = 'mondulkiri'), 'Bunong village homestay', 'budget', 15, 'homestay',
  'Sleep in a Bunong family home and share dinner and breakfast, which are usually included. Arrange it through a local guide.');
INSERT INTO hotels (province_id, name, budget_tier, nightly_usd, lodging_type, description)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-rong'), 'Lonely Beach Resort', 'comfort', 40, 'resort',
  'Beachfront bungalows on Koh Rong with a restaurant and bar, reached by boat from Sihanoukville.');
INSERT INTO hotels (province_id, name, budget_tier, nightly_usd, lodging_type, description)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-rong'), 'Beach bungalow on Koh Rong', 'budget', 15, 'guesthouse',
  'Simple fan bungalow near the pier with shared or basic bathrooms. Ask the boat crew or walk the beach to compare.');
INSERT INTO hotels (province_id, name, budget_tier, nightly_usd, lodging_type, description)
VALUES ((SELECT id FROM provinces WHERE slug = 'siem-reap'), 'Angkor Village Resort', 'comfort', 80, 'resort',
  'Garden resort with pool and Khmer-style villas, a short ride from the temples and Pub Street.');

COMMIT;
