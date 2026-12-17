-- Famous / hidden gem label and extra places. Run ONCE, after 06.
-- Fees are estimates; new map pins sit at the province centre until you set real coordinates.
WHENEVER SQLERROR CONTINUE NONE
ALTER SESSION SET CONTAINER = XEPDB1;
ALTER SESSION SET CURRENT_SCHEMA = SROK;
SET DEFINE OFF

ALTER TABLE places ADD (popularity VARCHAR2(10) DEFAULT 'hidden' NOT NULL
  CONSTRAINT places_pop_chk CHECK (popularity IN ('famous', 'hidden')));

UPDATE places SET popularity = 'famous' WHERE name IN (
  'Angkor Wat',
  'Bayon Temple',
  'Ta Prohm',
  'Royal Palace & Silver Pagoda',
  'Tuol Sleng Genocide Museum',
  'Wat Phnom',
  'Bokor National Park',
  'Kampot Pepper Farm',
  'Long Set Beach',
  'Night Plankton Swim',
  'Bamboo Train (Norry)',
  'Phnom Sampov Bat Caves',
  'Phare Circus',
  'Bou Sra Waterfall',
  'Elephant Valley Project',
  'Banteay Chhmar Temple',
  'Koh Paen Bamboo Bridge',
  'Kirirom National Park',
  'Sambor Prei Kuk',
  'Phnom Oudong',
  'Kampi Irrawaddy Dolphin Viewing',
  'Preah Vihear Temple',
  'Koh Ker Archaeological Site',
  'Yeak Laom Crater Lake'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Ang Trapeang Thmor Crane Sanctuary', 'visit', 'A wetland reservoir where sarus cranes gather in the dry season.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'banteay-meanchey';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Sorng Rukavorn Community Forest', 'visit', 'A forest protected by local monks, with quiet walking paths.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'oddar-meanchey';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Wat Hanchey', 'visit', 'A hilltop pagoda with old shrines and wide Mekong views.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'kampong-cham';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Prasat Kuh Nokor', 'visit', 'A small, peaceful Angkorian temple beside village life.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'kampong-thom';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Phnom Prasith', 'visit', 'Hill pagodas near Oudong, popular with local families.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'kandal';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Phnom Bayong', 'visit', 'A hilltop temple reached by a steep climb, with broad views.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'takeo';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Kep Crab Market', 'visit', 'Fresh crab cooked beside the sea.', 0, 'budget', latitude, longitude, image_url, 'famous' FROM provinces WHERE slug = 'kampot-kep';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Phnom Chhngok Cave Temple', 'visit', 'A small ancient brick shrine inside a limestone cave.', 1, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'kampot-kep';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Banteay Srei', 'visit', 'A temple known for fine pink sandstone carving. Fee is the Angkor pass.', 37, 'comfort', latitude, longitude, image_url, 'famous' FROM provinces WHERE slug = 'siem-reap';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Beng Mealea', 'visit', 'A jungle-covered temple left largely unrestored.', 10, 'comfort', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'siem-reap';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'National Museum of Cambodia', 'visit', 'The main collection of Khmer sculpture.', 10, 'comfort', latitude, longitude, image_url, 'famous' FROM provinces WHERE slug = 'phnom-penh';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Central Market (Phsar Thmey)', 'visit', 'The landmark art deco domed market.', 0, 'budget', latitude, longitude, image_url, 'famous' FROM provinces WHERE slug = 'phnom-penh';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Wat Banan', 'visit', 'A hilltop Angkorian temple up a long stairway.', 3, 'budget', latitude, longitude, image_url, 'famous' FROM provinces WHERE slug = 'battambang';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Samot Cheur Viewpoint', 'visit', 'The Sea Forest: rolling treetops as far as you can see.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'mondulkiri';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Saracen Bay', 'visit', 'The main white-sand bay on Koh Rong Sanloem.', 0, 'budget', latitude, longitude, image_url, 'famous' FROM provinces WHERE slug = 'koh-rong';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Koh Kong Island Day Trip', 'play', 'Boat trip to clear water and empty beaches in season.', 25, 'comfort', latitude, longitude, image_url, 'famous' FROM provinces WHERE slug = 'koh-kong';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Lumkut Lake', 'visit', 'A quiet forest-ringed lake away from the crowds.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'ratanakiri';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Wat Sorsor Moi Roi', 'visit', 'The hundred-pillar pagoda on the Mekong at Sambor.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'kratie';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Sopheakmit Waterfall', 'visit', 'Wide Mekong rapids near the Lao border.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'stung-treng';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Tmatboey Ibis Birdwatching', 'play', 'Community-run birding for the rare giant ibis.', 30, 'comfort', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'preah-vihear';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Phnom 1500', 'visit', 'Cool Cardamom Mountain viewpoint with misty mornings.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'pursat';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'O Tavao Waterfall', 'visit', 'A local picnic and swimming spot, best after the rains.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'pailin';

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url, popularity)
SELECT id, 'Vaiko Riverside', 'visit', 'An easy evening stroll where locals relax by the river.', 0, 'budget', latitude, longitude, image_url, 'hidden' FROM provinces WHERE slug = 'svay-rieng';

COMMIT;
