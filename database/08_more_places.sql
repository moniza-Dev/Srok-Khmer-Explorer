-- More places to visit. Run after 07. Safe to run again.
WHENEVER SQLERROR CONTINUE NONE
ALTER SESSION SET CONTAINER = XEPDB1;
ALTER SESSION SET CURRENT_SCHEMA = SROK;
SET DEFINE OFF

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Banteay Top Temple', 'visit', 'Quiet temple towers near Banteay Chhmar.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'banteay-meanchey' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Banteay Top Temple');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Battambang Old Town', 'visit', 'Colonial shophouses, cafes and galleries by the river.', 0, 'budget', latitude, longitude, image_url, 'famous' FROM provinces
WHERE slug = 'battambang' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Battambang Old Town');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Sre Ampel Waterfall', 'visit', 'Small falls and rock pools in Tuek Phos district.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'kampong-chhnang' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Sre Ampel Waterfall');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'O Dar Waterfall', 'visit', 'A wet-season waterfall that takes some effort to reach.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'kampong-chhnang' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'O Dar Waterfall');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Phnom Pichnil Pagoda', 'visit', 'A local pagoda for a calm cultural stop.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'kampong-speu' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Phnom Pichnil Pagoda');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Trapeang Kroloeng Pagoda', 'visit', 'A countryside pagoda in Phnom Sruoch district.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'kampong-speu' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Trapeang Kroloeng Pagoda');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Prasat Andet', 'visit', 'A small ancient brick temple in a pagoda compound.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'kampong-thom' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Prasat Andet');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Kien Svay Riverside', 'visit', 'Picnic huts on stilts where local families relax.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'kandal' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Kien Svay Riverside');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Botum Sakor National Park', 'visit', 'Coastal forest and mangroves best seen by boat.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'koh-kong' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Botum Sakor National Park');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Areng Valley', 'visit', 'A remote Cardamom valley with community ecotourism.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'koh-kong' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Areng Valley');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Police Beach', 'visit', 'An easy beach walk from Koh Touch village.', 0, 'budget', latitude, longitude, image_url, 'famous' FROM provinces
WHERE slug = 'koh-rong' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Police Beach');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Wat Roka Kandal', 'visit', 'A restored old wooden pagoda beside the Mekong.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'kratie' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Wat Roka Kandal');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Dak Dam Waterfall', 'visit', 'A quiet forest waterfall outside Sen Monorom.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'mondulkiri' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Dak Dam Waterfall');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Monorom Waterfall', 'visit', 'A popular swimming spot close to town.', 0, 'budget', latitude, longitude, image_url, 'famous' FROM provinces
WHERE slug = 'mondulkiri' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Monorom Waterfall');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Phnom Khieu Waterfall', 'visit', 'A forest waterfall that is best after the rains.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'pailin' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Phnom Khieu Waterfall');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Preah Vihear Eco-Global Museum', 'visit', 'A small museum on local nature and culture.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'preah-vihear' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Preah Vihear Eco-Global Museum');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Koh Sampov Meas', 'visit', 'A boat-shaped island park in the town river.', 0, 'budget', latitude, longitude, image_url, 'famous' FROM provinces
WHERE slug = 'pursat' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Koh Sampov Meas');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Thala Borivat Temple Site', 'visit', 'Remains of pre-Angkorian temples across the river.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'stung-treng' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Thala Borivat Temple Site');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Prasat Bassac', 'visit', 'Old temple remains in the countryside.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'svay-rieng' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Prasat Bassac');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Banteay Prei Nokor', 'visit', 'Earthen walls and temple remains of an ancient city.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces
WHERE slug = 'tboung-khmum' AND NOT EXISTS (SELECT 1 FROM places WHERE name = 'Banteay Prei Nokor');

COMMIT;