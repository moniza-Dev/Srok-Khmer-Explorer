-- ============================================================
-- Srok Khmer Explorer - Seed Data
-- Run AFTER 01_schema.sql on a fresh schema.
-- Foreign keys reference provinces by slug, so this script is
-- safe regardless of identity column values.
-- ============================================================

-- Docker auto-init executes this file as SYS in the CDB root. Switch to the
-- application PDB and schema; when run manually as SROK these fail harmlessly.
-- SET DEFINE OFF keeps the ampersands in names like "Kampot & Kep" literal.
WHENEVER SQLERROR CONTINUE NONE
ALTER SESSION SET CONTAINER = XEPDB1;
ALTER SESSION SET CURRENT_SCHEMA = SROK;
SET DEFINE OFF

-- ------------------------------------------------------------
-- PROVINCES
-- ------------------------------------------------------------
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Siem Reap', 'siem-reap', 'Northwest',
  'Home to the UNESCO-listed Angkor Archaeological Park, Siem Reap pairs monumental Khmer temples with a lively riverside town. Sunrise at Angkor Wat, the enigmatic faces of Bayon and the jungle-wrapped ruins of Ta Prohm are just the beginning, with floating villages, craft markets and a celebrated food scene nearby.',
  'November to March - cool, dry days and clear skies for temple-hopping.',
  '• Buy the Angkor pass at the official ticket office or online; a 1-day pass costs $37.' || CHR(10) ||
  '• Start temple days at sunrise to beat the heat and the crowds.' || CHR(10) ||
  '• Cover shoulders and knees when entering temples.' || CHR(10) ||
  '• A tuk-tuk for a full day of temples costs roughly $15 to $20.',
  13.3671000, 103.8448000, '/images/provinces/siem-reap.jpg'
);

INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Phnom Penh', 'phnom-penh', 'Central',
  'The energetic capital sits where the Mekong, Tonle Sap and Bassac rivers meet. Gleaming royal spires, sobering memorials, golden temples and a buzzing street-food scene make it a fascinating first or last stop in Cambodia.',
  'November to February - the most comfortable months for walking the city.',
  '• Use the PassApp or Grab apps for transparent tuk-tuk fares.' || CHR(10) ||
  '• The Royal Palace requires shoulders and knees to be covered.' || CHR(10) ||
  '• Carry small US dollar notes; most places accept USD and give change in riel.' || CHR(10) ||
  '• Try the night market near the riverside for cheap local eats.',
  11.5564000, 104.9282000, '/images/provinces/phnom-penh.jpg'
);

INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Kampot & Kep', 'kampot-kep', 'South Coast',
  'Laid-back riverside streets and French-era shophouses sit beneath the misty Bokor plateau, while Kep, its crab market and quiet beaches feel a world away. This is the heart of Cambodian pepper country - taste it straight from the vine.',
  'November to April - dry, breezy days ideal for river cruises and pepper farms.',
  '• A joint tuk-tuk day trip covers Bokor, a pepper farm and the salt fields.' || CHR(10) ||
  '• Kep crab is sold by weight at the market; agree on the price first.' || CHR(10) ||
  '• Bring cash - ATMs are limited outside Kampot town.' || CHR(10) ||
  '• Sunsets over the river are best from the old bridge.',
  10.6104000, 104.1819000, '/images/provinces/kampot-kep.jpg'
);

INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Koh Rong', 'koh-rong', 'Gulf Islands',
  'A short ferry ride from Sihanoukville, Koh Rong and quieter Koh Rong Sanloem offer powder-white sand, warm turquoise water and glowing night swims. Days pass slowly between beach hammocks, snorkelling trips and seafood barbecues.',
  'November to May - calm seas and clear water; avoid the stormy monsoon months.',
  '• Book ferry tickets through your hotel and keep the return time flexible.' || CHR(10) ||
  '• Bring enough cash; island ATMs are unreliable and fees are high.' || CHR(10) ||
  '• Use reef-safe sunscreen and avoid touching coral.' || CHR(10) ||
  '• Power cuts are common - pack a power bank and a torch.',
  10.7202000, 103.2417000, '/images/provinces/koh-rong.jpg'
);

INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Battambang', 'battambang', 'Northwest',
  'The relaxed second city is famous for its bamboo train, colonial shophouses and surrounding rice-bowl countryside. The bat caves of Phnom Sampov at dusk and the youthful energy of the Phare circus make it a rewarding stop.',
  'November to March - green rice fields and comfortable temperatures.',
  '• Ride the bamboo train early; it is busiest between 9am and 11am.' || CHR(10) ||
  '• Rent a bicycle to explore the riverside and colonial streets.' || CHR(10) ||
  '• Reach Phnom Sampov by 5pm to catch the bat exodus.' || CHR(10) ||
  '• Book circus tickets a day ahead in high season.',
  13.0957000, 103.2022000, '/images/provinces/battambang.jpg'
);

INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Mondulkiri', 'mondulkiri', 'Northeast',
  'Rolling hills, pine forests and misty highlands around Sen Monorom make this the wild east of Cambodia. Visit ethical elephant projects, chase waterfalls, sip local coffee and learn about Bunong hill-tribe culture.',
  'November to February - cool mornings, clear views and green landscapes.',
  '• Choose elephant projects carefully and avoid any venue that offers riding.' || CHR(10) ||
  '• Mornings and evenings are cold in the highlands - pack a jacket.' || CHR(10) ||
  '• Roads to waterfalls can be rough; hire a local driver.' || CHR(10) ||
  '• Carry riel for village stalls and homestays.',
  12.4558000, 107.1885000, '/images/provinces/mondulkiri.jpg'
);

-- ------------------------------------------------------------
-- PLACES - Siem Reap
-- ------------------------------------------------------------
INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'siem-reap'), 'Angkor Wat', 'visit',
  'The largest religious monument on earth and the defining image of Cambodia. Arrive before dawn to watch the five towers rise out of the lotus pond reflections.',
  37.00, 'premium', 13.4125000, 103.8670000, '/images/provinces/siem-reap.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'siem-reap'), 'Bayon Temple', 'visit',
  'A surreal temple mountain of 216 serene stone faces at the heart of Angkor Thom. Walk the upper terrace in late afternoon light.',
  37.00, 'premium', 13.4413000, 103.8587000, '/images/provinces/siem-reap.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'siem-reap'), 'Ta Prohm', 'visit',
  'Temple ruins locked in the embrace of giant silk-cotton trees. The jungle setting made it famous in popular film.',
  37.00, 'premium', 13.4348000, 103.8893000, '/images/provinces/siem-reap.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'siem-reap'), 'Angkor Zipline', 'play',
  'Glide through the canopy above Angkor Archaeological Park on a guided zipline course with safety gear and hotel transfers included.',
  55.00, 'premium', 13.4000000, 103.8800000, '/images/provinces/siem-reap.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'siem-reap'), 'Khmer Cooking Class', 'play',
  'Shop with a local chef at the morning market, then learn to pound kroeung paste and cook fish amok in a garden kitchen.',
  25.00, 'comfort', 13.3545000, 103.8555000, '/images/provinces/siem-reap.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'siem-reap'), 'Kompong Phluk Floating Village', 'visit',
  'Boat through a stilted village and flooded forest on the great Tonle Sap lake, home to fishing families who live above the water.',
  25.00, 'comfort', 13.1752000, 103.9667000, '/images/provinces/siem-reap.jpg');

-- ------------------------------------------------------------
-- PLACES - Phnom Penh
-- ------------------------------------------------------------
INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'phnom-penh'), 'Royal Palace & Silver Pagoda', 'visit',
  'The gilded royal residence with the Silver Pagoda, manicured gardens and the famous moonstone threshold. A dress code applies.',
  10.00, 'comfort', 11.5647000, 104.9310000, '/images/provinces/phnom-penh.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'phnom-penh'), 'Tuol Sleng Genocide Museum', 'visit',
  'A former school turned prison, preserved as a memorial to the Khmer Rouge era. The audio guide is essential for context.',
  5.00, 'budget', 11.5494000, 104.9179000, '/images/provinces/phnom-penh.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'phnom-penh'), 'Wat Phnom', 'visit',
  'The hilltop temple that gave the capital its name, surrounded by gardens and a steady stream of pilgrims and fortune tellers.',
  1.00, 'budget', 11.5762000, 104.9230000, '/images/provinces/phnom-penh.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'phnom-penh'), 'Koh Dach Silk Island', 'visit',
  'Cycle quiet lanes on an island in the Mekong, visit silk weavers and finish with a riverside lunch away from the city noise.',
  5.00, 'budget', 11.6150000, 104.9480000, '/images/provinces/phnom-penh.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'phnom-penh'), 'Evening Street Food Tour', 'play',
  'Follow a local guide through night markets for grilled skewers, noodles and sweet endings, with tastings included.',
  18.00, 'comfort', 11.5696000, 104.9210000, '/images/provinces/phnom-penh.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'phnom-penh'), 'Khmer Apsara Dance Class', 'play',
  'Learn the graceful hand gestures and slow steps of classical Apsara dance in a small studio near the riverside.',
  20.00, 'comfort', 11.5620000, 104.9180000, '/images/provinces/phnom-penh.jpg');

-- ------------------------------------------------------------
-- PLACES - Kampot & Kep
-- ------------------------------------------------------------
INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampot-kep'), 'Bokor National Park', 'visit',
  'A misty plateau of abandoned French-era buildings, forest trails and sweeping views over the Gulf of Thailand.',
  10.00, 'comfort', 10.6344000, 104.0249000, '/images/provinces/kampot-kep.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampot-kep'), 'Kampot Pepper Farm', 'visit',
  'Walk the trellised rows and taste fresh green, black and red pepper at a family-run farm that supplies top kitchens.',
  5.00, 'budget', 10.6410000, 104.1690000, '/images/provinces/kampot-kep.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampot-kep'), 'Sunset River Cruise', 'play',
  'Drift along the Kampot river as the sky turns gold, with mangrove forests and the Bokor silhouettes on either side.',
  10.00, 'comfort', 10.6060000, 104.1825000, '/images/provinces/kampot-kep.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampot-kep'), 'Rabbit Island Boat Trip', 'play',
  'A short boat ride reaches Koh Tonsay, where hammocks, seafood shacks and clear water make an easy beach day.',
  8.00, 'comfort', 10.5350000, 104.3050000, '/images/provinces/kampot-kep.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampot-kep'), 'Kep National Park Walk', 'play',
  'A shaded loop trail above Kep with coastal viewpoints, hidden pagodas and plenty of monkeys.',
  1.00, 'budget', 10.4900000, 104.3100000, '/images/provinces/kampot-kep.jpg');

-- ------------------------------------------------------------
-- PLACES - Koh Rong
-- ------------------------------------------------------------
INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-rong'), 'Long Set Beach', 'visit',
  'A calm, long sweep of pale sand on the quiet side of Koh Rong, ideal for swimming, sunsets and low-key beach bars.',
  0.00, 'budget', 10.7250000, 103.2300000, '/images/provinces/koh-rong.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-rong'), 'Night Plankton Swim', 'play',
  'Swim after dark in water that sparkles with bioluminescent plankton - a guided boat trip leaves most evenings.',
  10.00, 'comfort', 10.7160000, 103.2450000, '/images/provinces/koh-rong.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-rong'), 'Snorkeling & Fishing Day Trip', 'play',
  'Sail to offshore reefs and quiet coves, snorkel coral gardens and grill the catch on deck before returning at sunset.',
  20.00, 'comfort', 10.7200000, 103.2400000, '/images/provinces/koh-rong.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-rong'), 'Scuba Diving Discovery', 'play',
  'Try a supervised introductory dive or go for a full certification at a dive centre on the island.',
  70.00, 'premium', 10.7300000, 103.2520000, '/images/provinces/koh-rong.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-rong'), 'Lazy Beach on Koh Rong Sanloem', 'visit',
  'A crescent of soft sand backed by jungle, with simple bungalows and water clear enough to see your feet.',
  0.00, 'budget', 10.6078000, 103.2725000, '/images/provinces/koh-rong.jpg');

-- ------------------------------------------------------------
-- PLACES - Battambang
-- ------------------------------------------------------------
INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'battambang'), 'Bamboo Train (Norry)', 'play',
  'Rumble through the rice fields on a bamboo platform, then help the driver reassemble the frame when another train appears.',
  5.00, 'budget', 13.0806000, 103.2206000, '/images/provinces/battambang.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'battambang'), 'Phnom Sampov Bat Caves', 'visit',
  'Climb the hill temple in the afternoon, then watch millions of bats stream out of the cave mouth at dusk.',
  3.00, 'budget', 13.0340000, 103.1046000, '/images/provinces/battambang.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'battambang'), 'Phare Circus', 'play',
  'Acrobatics, live music and Cambodian storytelling performed by graduates of the Phare Ponleu Selpak arts school.',
  10.00, 'comfort', 13.0950000, 103.1900000, '/images/provinces/battambang.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'battambang'), 'Wat Ek Phnom', 'visit',
  'An 11th-century temple ruin with carvings and a giant seated Buddha nearby, reachable by a pleasant countryside road.',
  2.00, 'budget', 13.1667000, 103.1833000, '/images/provinces/battambang.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'battambang'), 'Rice Paper & Rice Wine Village', 'play',
  'Watch rice paper being dried in the sun and sample rice wine in a rural village outside the city.',
  5.00, 'budget', 13.1200000, 103.1700000, '/images/provinces/battambang.jpg');

-- ------------------------------------------------------------
-- PLACES - Mondulkiri
-- ------------------------------------------------------------
INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'mondulkiri'), 'Elephant Valley Project', 'play',
  'A sanctuary where rescued elephants roam forested hills; join a guided day visit focused on observation, not riding.',
  65.00, 'premium', 12.4310000, 107.1300000, '/images/provinces/mondulkiri.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'mondulkiri'), 'Bou Sra Waterfall', 'visit',
  'A double-tier waterfall in the jungle with swimming pools at the base and local food stalls nearby.',
  2.50, 'budget', 12.5667000, 107.4167000, '/images/provinces/mondulkiri.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'mondulkiri'), 'Sen Monorom Coffee & Hill Tribe Trek', 'play',
  'Trek through coffee farms and pine forest with a Bunong guide, learning about the seasons of the highlands.',
  35.00, 'premium', 12.4558000, 107.1885000, '/images/provinces/mondulkiri.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'mondulkiri'), 'Bunong Village Homestay', 'play',
  'Stay with a Bunong family in a traditional village and share a home-cooked dinner around the fire.',
  15.00, 'comfort', 12.4700000, 107.2000000, '/images/provinces/mondulkiri.jpg');

-- ------------------------------------------------------------
-- LOCAL FOODS
-- ------------------------------------------------------------
INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'siem-reap'), 'Fish Amok', N'អាម៉ុកត្រី', 'ah-mok trey',
  'The national dish of Cambodia: a silky coconut and lemongrass fish custard steamed in a banana leaf cup.',
  'Freshwater fish, kroeung spice paste, coconut milk, eggs, banana leaf, kaffir lime',
  'mild', 4.50, 'comfort', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'siem-reap'), 'Beef Lok Lak', N'ឡុកឡាក់', 'lok lak',
  'Wok-seared beef cubes served with a peppery lime dip, fresh salad and steamed rice.',
  'Beef, oyster sauce, black pepper, lime, tomato, onion, lettuce, rice',
  'mild', 5.00, 'comfort', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'siem-reap'), 'Khmer Red Curry', N'សម្លការី', 'samlor kari',
  'A gently sweet coconut curry with chicken, potato and pumpkin, often served with baguette or rice.',
  'Chicken, coconut milk, kroeung, potato, pumpkin, fish sauce, basil',
  'medium', 5.00, 'comfort', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'phnom-penh'), 'Kuy Teav', N'គុយទាវ', 'koy-tiao',
  'The classic Cambodian breakfast: rice noodles in a clear pork broth with herbs and a squeeze of lime.',
  'Rice noodles, pork broth, minced pork, beansprouts, spring onion, fried garlic',
  'mild', 2.50, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'phnom-penh'), 'Bai Sach Chrouk', N'បាយសាច់ជ្រូក', 'bai sach chrouk',
  'Fragrant broken rice topped with caramelised grilled pork and pickled vegetables - a street-side staple.',
  'Broken rice, pork, palm sugar, garlic, fish sauce, pickled cucumber and carrot',
  'mild', 2.00, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'phnom-penh'), 'Nom Banh Chok', N'នំបញ្ចុក', 'nom banh chok',
  'Cool rice vermicelli piled with herbs and drenched in a fragrant fish and lemongrass gravy.',
  'Rice vermicelli, fish gravy, lemongrass, turmeric, banana flower, mint, beansprouts',
  'medium', 2.00, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampot-kep'), 'Kep Crab with Kampot Pepper', N'ក្តាមម្រេចកំពត', 'kdam mrech kampot',
  'Sweet blue swimmer crab stir-fried with fresh green Kampot peppercorns and garlic. The signature dish of Kep.',
  'Blue swimmer crab, green Kampot peppercorns, garlic, lime, fish sauce, spring onion',
  'medium', 12.00, 'premium', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampot-kep'), 'Sour Fish Soup', N'សម្លម្ជូរត្រី', 'samlor machu trey',
  'A tangy tamarind fish soup with pineapple, tomato and morning glory - refreshing on a hot day.',
  'River fish, tamarind, pineapple, tomato, morning glory, lemongrass, fish sauce',
  'medium', 3.50, 'comfort', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-rong'), 'Grilled Snapper with Lime', N'ត្រីអាំង', 'trey aang',
  'Whole reef snapper grilled over charcoal and dressed with lime, garlic and Kampot pepper.',
  'Snapper, lime, garlic, Kampot pepper, fish sauce, herbs',
  'mild', 8.00, 'comfort', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-rong'), 'Grilled Squid', N'មឹកអាំង', 'meuk aang',
  'Fresh squid brushed with a sweet-savoury glaze and grilled on the beach, served with a chilli dip.',
  'Squid, palm sugar, fish sauce, garlic, chilli, lime',
  'medium', 7.00, 'comfort', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-rong'), 'Fresh Coconut Water', N'ទឹកដូង', 'teuk doung',
  'Chilled straight from the palm - the island favourite way to cool down.',
  'Young green coconut',
  'mild', 1.50, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'battambang'), 'Kralan', N'ក្រឡាន', 'krah-lan',
  'Sticky rice mixed with black beans and coconut milk, packed into bamboo tubes and roasted over charcoal.',
  'Sticky rice, black beans, coconut milk, salt, bamboo tube',
  'mild', 1.50, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'battambang'), 'Pumpkin Custard', N'សង្ខ្យាល្ពៅ', 'sankhya lapov',
  'A whole pumpkin steamed with a rich coconut and egg custard - a favourite Khmer dessert.',
  'Pumpkin, coconut milk, eggs, palm sugar, salt',
  'mild', 2.50, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'mondulkiri'), 'Bamboo Soup', N'ស៊ុបទឹកឫស្សី', 'soup teuk russey',
  'A highland speciality of tender bamboo shoots simmered with pork, lemongrass and turmeric.',
  'Bamboo shoots, pork, lemongrass, turmeric, garlic, fish sauce, basil',
  'medium', 3.00, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'mondulkiri'), 'Honey Grilled Chicken', N'មាន់អាំងទឹកឃ្មុំ', 'moan aang teuk khmum',
  'Free-range chicken marinated in wild honey, garlic and pepper, then grilled over open fire.',
  'Chicken, wild honey, garlic, black pepper, fish sauce, lemongrass',
  'mild', 5.00, 'comfort', NULL);

COMMIT;
