-- ============================================================
-- Srok Khmer Explorer - Adds the 18 provinces that were missing
-- (run ONCE, AFTER 05_phnom_penh_hotel.sql).
-- Descriptions, fees and coordinates are best-effort estimates:
-- please verify them before launch. Photos are placeholders; replace
-- frontend/public/images/provinces/<slug>.jpg with a real photo.
-- ============================================================
WHENEVER SQLERROR CONTINUE NONE
ALTER SESSION SET CONTAINER = XEPDB1;
ALTER SESSION SET CURRENT_SCHEMA = SROK;
SET DEFINE OFF

-- Banteay Meanchey
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Banteay Meanchey', 'banteay-meanchey', 'Northwest',
  'Cambodia''s gateway to Thailand is also home to the vast, remote temple of Banteay Chhmar, built under Jayavarman VII and known for its carved galleries. Beyond the busy Poipet border, the province rewards slow travellers with village homestays and quiet cycling through rice country.',
  'November to February - cooler, drier weather for temple exploring.',
  '• Poipet is a busy land border with Thailand; cross early in the day and keep your visa ready.' || CHR(10) ||
  '• Banteay Chhmar lies north of Sisophon; ask your guesthouse to arrange a driver.' || CHR(10) ||
  '• Community-based tourism at Banteay Chhmar supports local families, so book homestays ahead.' || CHR(10) ||
  '• Bring water and sun protection; the temple site has little shade.',
  13.5865000, 102.9739000, '/images/provinces/banteay-meanchey.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'banteay-meanchey'), 'Banteay Chhmar Temple', 'visit',
  'A sprawling temple complex of Jayavarman VII with weathered carved galleries, tumbled towers and very few visitors.',
  0.00, 'budget', 14.0707000, 103.0891000, '/images/provinces/banteay-meanchey.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'banteay-meanchey'), 'Banteay Chhmar Village Cycling Tour', 'play',
  'Cycle through rice paddies and villages around the temple with a community guide, with a home-cooked lunch stop.',
  8.00, 'comfort', 14.0700000, 103.0900000, '/images/provinces/banteay-meanchey.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'banteay-meanchey'), 'Sisophon Town Market', 'visit',
  'A lively local market for snacks, fruit and everyday Cambodian life in the provincial capital.',
  0.00, 'budget', 13.5865000, 102.9739000, '/images/provinces/banteay-meanchey.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'banteay-meanchey'), 'Num Banh Chok', N'នំបញ្ចុក', 'nom banh chok',
  'Cool rice vermicelli piled with herbs and drenched in a fragrant fish and lemongrass gravy.',
  'Rice vermicelli, fish gravy, lemongrass, turmeric, banana flower, mint, beansprouts',
  'medium', 2.00, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'banteay-meanchey'), 'Bai Sach Chrouk', N'បាយសាច់ជ្រូក', 'bai sach chrouk',
  'Fragrant broken rice topped with caramelised grilled pork and pickled vegetables - a street-side staple.',
  'Broken rice, pork, palm sugar, garlic, fish sauce, pickled cucumber and carrot',
  'mild', 2.00, 'budget', NULL);

-- Kampong Cham
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Kampong Cham', 'kampong-cham', 'Central',
  'A relaxed Mekong river town with French-colonial buildings, rubber plantations and the famous bamboo bridge to Koh Paen island in the dry season. Nearby roadside stalls sell adventurous snacks, including crispy fried tarantulas.',
  'November to April - dry season, when the Koh Paen bamboo bridge is open.',
  '• The Koh Paen bamboo bridge is rebuilt each dry season and removed before the rains; check locally that it is open.' || CHR(10) ||
  '• Skuon, along Highway 6 towards Phnom Penh, is the best-known stop for fried tarantulas.' || CHR(10) ||
  '• Rent a bicycle or scooter to explore Wat Nokor and the riverfront at your own pace.',
  11.9930000, 105.4635000, '/images/provinces/kampong-cham.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-cham'), 'Koh Paen Bamboo Bridge', 'visit',
  'A long seasonal bridge of bamboo and wood linking the riverbank to Koh Paen island, rebuilt every dry season.',
  1.00, 'budget', 12.0140000, 105.4820000, '/images/provinces/kampong-cham.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-cham'), 'Wat Nokor', 'visit',
  'An 11th-century Angkorian sandstone shrine with a working modern pagoda built right into the ancient walls.',
  2.00, 'budget', 11.9990000, 105.4610000, '/images/provinces/kampong-cham.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-cham'), 'Phnom Pros and Phnom Srey', 'visit',
  'The legendary Man and Woman hills just outside town, with temple views and local legends about their origin.',
  0.00, 'budget', 12.0070000, 105.4540000, '/images/provinces/kampong-cham.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-cham'), 'Skuon Spider Market Stop', 'visit',
  'The famous roadside market where vendors sell fried tarantulas and other crunchy snacks to curious travellers.',
  0.00, 'budget', 12.4467000, 105.2500000, '/images/provinces/kampong-cham.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-cham'), 'Fried Tarantula', N'អាពីងចៀន', 'a-ping chien',
  'A crunchy adventurous snack: whole tarantulas fried with garlic and salt, sold at roadside stalls.',
  'Tarantula, garlic, salt, sugar, oil, lime and pepper dip',
  'mild', 1.00, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-cham'), 'Num Banh Chok', N'នំបញ្ចុក', 'nom banh chok',
  'Cool rice vermicelli piled with herbs and drenched in a fragrant fish and lemongrass gravy.',
  'Rice vermicelli, fish gravy, lemongrass, turmeric, banana flower, mint, beansprouts',
  'medium', 2.00, 'budget', NULL);

-- Kampong Chhnang
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Kampong Chhnang', 'kampong-chhnang', 'Central',
  'Known as the land of potters, Kampong Chhnang sits on the Tonle Sap river with clay-pot villages, stilted floating communities and the hilltop of Phnom Neang Kangrei. It is easy to combine with Phnom Penh or Siem Reap on the road north.',
  'November to March - dry weather; boat rides are fullest when the Tonle Sap is high, August to December.',
  '• Ask before photographing families in floating villages.' || CHR(10) ||
  '• Boat tours are priced per boat, so sharing with other travellers saves money.' || CHR(10) ||
  '• Pottery is fragile; buy small pieces and ask sellers to wrap them well.',
  12.2500000, 104.6667000, '/images/provinces/kampong-chhnang.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-chhnang'), 'Ondong Rossey Pottery Village', 'visit',
  'Watch villagers shape and fire traditional clay pots in a community that has made pottery for generations.',
  0.00, 'budget', 12.2300000, 104.6900000, '/images/provinces/kampong-chhnang.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-chhnang'), 'Kampong Chhnang Floating Village Boat Trip', 'play',
  'A boat ride through the stilted and floating homes of the Tonle Sap, with fishing nets, fish farms and floating shops.',
  8.00, 'comfort', 12.2400000, 104.6000000, '/images/provinces/kampong-chhnang.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-chhnang'), 'Phnom Neang Kangrei', 'visit',
  'A hilltop pagoda above the town with wide views over palm trees and rice fields.',
  0.00, 'budget', 12.2800000, 104.6500000, '/images/provinces/kampong-chhnang.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-chhnang'), 'Sour Fish Soup', N'សម្លម្ជូរត្រី', 'samlor machu trei',
  'A bright, tangy soup of fish, tamarind or lime and fresh herbs, a home-cooking favourite.',
  'River fish, tamarind, lemongrass, pineapple, tomato, herbs, rice',
  'medium', 3.00, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-chhnang'), 'Grilled Fish (Trei Ang)', N'ត្រីអាំង', 'trei ahng',
  'Whole river fish grilled over charcoal and eaten wrapped in fresh leaves and herbs with a tangy dipping sauce.',
  'Freshwater fish, lemongrass, garlic, fresh herbs, lettuce, lime dipping sauce',
  'mild', 3.50, 'comfort', NULL);

-- Kampong Speu
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Kampong Speu', 'kampong-speu', 'Central',
  'Just west of Phnom Penh, Kampong Speu offers the pine-covered hills of Kirirom National Park, the Chambok community ecotourism area and Cambodia''s highest peak, Phnom Aural. The province is also known for its palm sugar.',
  'November to March - cool, dry weather for hiking and waterfalls.',
  '• Kirirom is cooler than the lowlands, so bring a light jacket for mornings.' || CHR(10) ||
  '• Chambok community ecotourism provides local guides and a hike to a seasonal waterfall.' || CHR(10) ||
  '• Phnom Aural treks need a guide; arrange them through a local operator.' || CHR(10) ||
  '• Look for palm sugar sold at roadside stalls; it makes a good gift.',
  11.4559000, 104.5207000, '/images/provinces/kampong-speu.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-speu'), 'Kirirom National Park', 'visit',
  'Pine forests, cool air, viewpoints and waterfalls in a hill park only a few hours from Phnom Penh.',
  5.00, 'budget', 11.3180000, 104.0500000, '/images/provinces/kampong-speu.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-speu'), 'Chambok Waterfall Hike', 'play',
  'A community-guided trek through forest to a seasonal waterfall, run by local villagers as ecotourism.',
  8.00, 'comfort', 11.4200000, 104.2400000, '/images/provinces/kampong-speu.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-speu'), 'Palm Sugar Village Visit', 'visit',
  'See how villagers climb sugar palms and cook the sap into sweet palm sugar.',
  0.00, 'budget', 11.4559000, 104.5207000, '/images/provinces/kampong-speu.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-speu'), 'Phnom Aural Summit Trek', 'play',
  'A guided trek to the top of Cambodia''s highest mountain through cloud forest.',
  45.00, 'premium', 12.0170000, 104.1720000, '/images/provinces/kampong-speu.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-speu'), 'Palm Sugar Sweets', N'ស្ករត្នោត', 'skor tnaot',
  'Soft sweets and cakes made with local palm sugar, sold by roadside stalls and village makers.',
  'Palm sugar, rice flour, coconut, sesame',
  'mild', 1.00, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-speu'), 'Grilled Beef (Sach Ko Ang)', N'សាច់គោអាំង', 'sach ko ahng',
  'Marinated beef grilled over charcoal and served with rice and a spicy lime-pepper dip.',
  'Beef, lemongrass, garlic, fish sauce, lime, black pepper, rice',
  'mild', 3.00, 'budget', NULL);

-- Kampong Thom
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Kampong Thom', 'kampong-thom', 'Central',
  'Home to Sambor Prei Kuk, the pre-Angkorian capital of Isanapura and a UNESCO World Heritage Site, Kampong Thom also offers the Phnom Santuk pilgrimage hill and Tonle Sap floating villages. It is a natural stop between Phnom Penh and Siem Reap.',
  'November to March - dry weather; floating villages are best at high water.',
  '• Sambor Prei Kuk is about 30 km from Kampong Thom town; a tuk-tuk or motorbike works well.' || CHR(10) ||
  '• Phnom Santuk has about 800 steps; climb early to avoid the heat.' || CHR(10) ||
  '• Floating village visits at Kampong Kleang are best during the wet-season high water.',
  12.7111000, 104.8887000, '/images/provinces/kampong-thom.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-thom'), 'Sambor Prei Kuk', 'visit',
  'Brick temples from the 7th century scattered through forest, older than Angkor and now UNESCO-listed.',
  10.00, 'comfort', 12.8700000, 105.0400000, '/images/provinces/kampong-thom.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-thom'), 'Phnom Santuk', 'visit',
  'A sacred hill with a long stairway, hilltop pagoda and a big reclining Buddha.',
  0.00, 'budget', 12.5600000, 104.7800000, '/images/provinces/kampong-thom.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-thom'), 'Kampong Kleang Floating Village', 'play',
  'Boat through a Tonle Sap village built on tall stilts, with a flooded forest nearby.',
  12.00, 'comfort', 13.0500000, 104.1000000, '/images/provinces/kampong-thom.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-thom'), 'Num Banh Chok', N'នំបញ្ចុក', 'nom banh chok',
  'Cool rice vermicelli piled with herbs and drenched in a fragrant fish and lemongrass gravy.',
  'Rice vermicelli, fish gravy, lemongrass, turmeric, banana flower, mint, beansprouts',
  'medium', 2.00, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kampong-thom'), 'Kralan', N'ក្រឡាន', 'krah-lan',
  'Sticky rice mixed with black beans and coconut milk, packed into bamboo tubes and roasted over charcoal.',
  'Sticky rice, black beans, coconut milk, salt, bamboo tube',
  'mild', 1.50, 'budget', NULL);

-- Kandal
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Kandal', 'kandal', 'Central',
  'Surrounding Phnom Penh, Kandal makes an easy half-day escape: climb to the old royal capital at Phnom Oudong, cycle around Koh Dach (Silk Island) and visit Mekong villages known for weaving.',
  'November to March - dry and cool for day trips from Phnom Penh.',
  '• Silk Island is reached by a short ferry crossing; check ferry times before you go.' || CHR(10) ||
  '• Phnom Oudong has many steps; wear comfortable shoes.' || CHR(10) ||
  '• Buy silk directly from weavers for the best prices.',
  11.4803000, 104.9555000, '/images/provinces/kandal.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kandal'), 'Phnom Oudong', 'visit',
  'The former royal capital of Cambodia, with hilltop stupas and sweeping views of the plains.',
  0.00, 'budget', 11.7940000, 104.7230000, '/images/provinces/kandal.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kandal'), 'Koh Dach Silk Island by Bicycle', 'play',
  'Cycle quiet village lanes on a Mekong island dotted with silk weaving houses.',
  5.00, 'budget', 11.6450000, 104.9560000, '/images/provinces/kandal.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kandal'), 'Koh Dach Silk Weaving Workshop', 'visit',
  'Watch weavers make traditional Cambodian silk on handlooms and buy scarves and cloth.',
  0.00, 'budget', 11.6450000, 104.9560000, '/images/provinces/kandal.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kandal'), 'Grilled Fish (Trei Ang)', N'ត្រីអាំង', 'trei ahng',
  'Whole river fish grilled over charcoal and eaten wrapped in fresh leaves and herbs with a tangy dipping sauce.',
  'Freshwater fish, lemongrass, garlic, fresh herbs, lettuce, lime dipping sauce',
  'mild', 3.50, 'comfort', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kandal'), 'Bai Sach Chrouk', N'បាយសាច់ជ្រូក', 'bai sach chrouk',
  'Fragrant broken rice topped with caramelised grilled pork and pickled vegetables - a street-side staple.',
  'Broken rice, pork, palm sugar, garlic, fish sauce, pickled cucumber and carrot',
  'mild', 2.00, 'budget', NULL);

-- Koh Kong
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Koh Kong', 'koh-kong', 'Southwest Coast',
  'Cambodia''s wild southwest: mangrove estuaries, the Cardamom Mountains rainforest, waterfalls and quiet islands. Koh Kong is the place for kayaking, jungle trekking and community-run ecotourism near Chi Phat.',
  'November to March - dry season for trekking, kayaking and boat trips.',
  '• Many Cardamom trips need a guide and advance booking; the Chi Phat community office arranges them.' || CHR(10) ||
  '• Tatai waterfall and river are especially beautiful at the end of the wet season.' || CHR(10) ||
  '• The Thai border at Cham Yeam is near Koh Kong town; check visa rules first.',
  11.6153000, 102.9840000, '/images/provinces/koh-kong.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-kong'), 'Chi Phat Community-Based Ecotourism', 'play',
  'Guided jungle treks, cycling and bird watching in the Cardamom Mountains, with village homestays.',
  25.00, 'comfort', 11.4500000, 103.3100000, '/images/provinces/koh-kong.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-kong'), 'Tatai Waterfall and River Kayaking', 'play',
  'Kayak or swim in a pretty jungle river and waterfall in the Cardamoms.',
  15.00, 'comfort', 11.5700000, 103.1100000, '/images/provinces/koh-kong.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-kong'), 'Peam Krasop Mangrove Boat Trip', 'play',
  'A boat ride through a protected mangrove forest and fishing villages.',
  12.00, 'comfort', 11.5800000, 102.9000000, '/images/provinces/koh-kong.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-kong'), 'Koh Kong Riverfront', 'visit',
  'A relaxed riverside promenade with the town bridge, sunsets and seafood stalls.',
  0.00, 'budget', 11.6153000, 102.9840000, '/images/provinces/koh-kong.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-kong'), 'Grilled Squid (Muek Ang)', N'មឹកអាំង', 'muek ahng',
  'Fresh squid grilled over coals and served with a tangy chilli and lime seafood sauce.',
  'Squid, garlic, chilli, lime, pepper, fish sauce',
  'medium', 4.00, 'comfort', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'koh-kong'), 'Fish Amok', N'អាម៉ុកត្រី', 'ah-mok trey',
  'The national dish of Cambodia: a silky coconut and lemongrass fish custard steamed in a banana leaf cup.',
  'Freshwater fish, kroeung spice paste, coconut milk, eggs, banana leaf, kaffir lime',
  'mild', 4.50, 'comfort', NULL);

-- Kratie
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Kratie', 'kratie', 'Northeast',
  'A quiet Mekong town famous for endangered Irrawaddy dolphins, car-free Koh Trong island and beautiful sunsets over the river. Kratie is also a good stopping point on the way to Mondulkiri and Ratanakiri.',
  'November to April - dry season with good light and easy river trips.',
  '• Dolphin sightings are best early morning or late afternoon.' || CHR(10) ||
  '• Koh Trong island is a short ferry ride; rent a bicycle there.' || CHR(10) ||
  '• The town riverfront is the best place to watch the sunset.',
  12.4881000, 106.0188000, '/images/provinces/kratie.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kratie'), 'Kampi Irrawaddy Dolphin Viewing', 'play',
  'A boat trip on the Mekong to see the rare Irrawaddy dolphins surface and play.',
  9.00, 'comfort', 12.4300000, 105.9900000, '/images/provinces/kratie.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kratie'), 'Koh Trong Island by Bicycle', 'play',
  'Cycle quiet lanes through villages, orchards and pagodas on a Mekong river island.',
  3.00, 'budget', 12.4900000, 106.0000000, '/images/provinces/kratie.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kratie'), 'Phnom Sambok', 'visit',
  'A hilltop pagoda above the Mekong with panoramic river views.',
  0.00, 'budget', 12.5800000, 106.0500000, '/images/provinces/kratie.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kratie'), 'Kratie Riverfront Sunset', 'visit',
  'A relaxed promenade for sunset watching, local snacks and river views.',
  0.00, 'budget', 12.4881000, 106.0188000, '/images/provinces/kratie.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kratie'), 'Grilled Fish (Trei Ang)', N'ត្រីអាំង', 'trei ahng',
  'Whole river fish grilled over charcoal and eaten wrapped in fresh leaves and herbs with a tangy dipping sauce.',
  'Freshwater fish, lemongrass, garlic, fresh herbs, lettuce, lime dipping sauce',
  'mild', 3.50, 'comfort', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'kratie'), 'Num Banh Chok', N'នំបញ្ចុក', 'nom banh chok',
  'Cool rice vermicelli piled with herbs and drenched in a fragrant fish and lemongrass gravy.',
  'Rice vermicelli, fish gravy, lemongrass, turmeric, banana flower, mint, beansprouts',
  'medium', 2.00, 'budget', NULL);

-- Oddar Meanchey
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Oddar Meanchey', 'oddar-meanchey', 'Northwest',
  'A remote northern province along the Dangrek Mountains, best known for Anlong Veng, the last stronghold of the Khmer Rouge, and quiet Angkorian-era ruins. It rewards travellers who are interested in recent history.',
  'November to February - cooler and drier, easier on rough roads.',
  '• Anlong Veng sights are historical and low-key; a local guide adds helpful context.' || CHR(10) ||
  '• Roads in the north can be rough in the wet season; allow extra time.' || CHR(10) ||
  '• Facilities are basic, so carry cash and water.',
  14.1805000, 103.5176000, '/images/provinces/oddar-meanchey.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'oddar-meanchey'), 'Ta Mok''s House', 'visit',
  'The former home of a senior Khmer Rouge leader, now a quiet historical site in Anlong Veng.',
  0.00, 'budget', 14.2536000, 104.0475000, '/images/provinces/oddar-meanchey.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'oddar-meanchey'), 'Anlong Veng Cremation Site', 'visit',
  'A simple memorial site tied to the end of the Khmer Rouge era, presented as history.',
  0.00, 'budget', 14.2600000, 104.0300000, '/images/provinces/oddar-meanchey.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'oddar-meanchey'), 'Dangrek Mountains Viewpoint', 'visit',
  'A viewpoint on the Dangrek escarpment with wide views over the Cambodian plains.',
  0.00, 'budget', 14.3300000, 104.0700000, '/images/provinces/oddar-meanchey.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'oddar-meanchey'), 'Lap Khmer', N'ឡាបខ្មែរ', 'lap khmer',
  'A zesty Khmer beef salad with lime, herbs and toasted rice powder, usually eaten with rice.',
  'Beef, lime, lemongrass, toasted rice powder, mint, basil, chilli',
  'medium', 3.50, 'comfort', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'oddar-meanchey'), 'Num Banh Chok', N'នំបញ្ចុក', 'nom banh chok',
  'Cool rice vermicelli piled with herbs and drenched in a fragrant fish and lemongrass gravy.',
  'Rice vermicelli, fish gravy, lemongrass, turmeric, banana flower, mint, beansprouts',
  'medium', 2.00, 'budget', NULL);

-- Pailin
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Pailin', 'pailin', 'Northwest',
  'A small gem-mining town near the Thai border, with a hilltop temple, gem markets and forested hills. Pailin is a quiet stop for travellers moving between Battambang and Thailand.',
  'November to February - cooler, drier weather.',
  '• Gem shops sell stones of varying quality; compare prices and be careful with expensive purchases.' || CHR(10) ||
  '• Pailin is roughly two hours from Battambang by road.' || CHR(10) ||
  '• Wat Phnom Yat has good views over town; go in the late afternoon.',
  12.8489000, 102.6093000, '/images/provinces/pailin.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'pailin'), 'Wat Phnom Yat', 'visit',
  'A hilltop temple above Pailin with city views and a peaceful atmosphere.',
  0.00, 'budget', 12.8600000, 102.6200000, '/images/provinces/pailin.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'pailin'), 'Pailin Gem Market', 'visit',
  'Browse stalls of rubies, sapphires and other local gems, and watch cutters at work.',
  0.00, 'budget', 12.8489000, 102.6093000, '/images/provinces/pailin.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'pailin'), 'Num Banh Chok', N'នំបញ្ចុក', 'nom banh chok',
  'Cool rice vermicelli piled with herbs and drenched in a fragrant fish and lemongrass gravy.',
  'Rice vermicelli, fish gravy, lemongrass, turmeric, banana flower, mint, beansprouts',
  'medium', 2.00, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'pailin'), 'Kuy Teav', N'គុយទាវ', 'koy-tiao',
  'The classic Cambodian breakfast: rice noodles in a clear pork broth with herbs and a squeeze of lime.',
  'Rice noodles, pork broth, minced pork, beansprouts, spring onion, fried garlic',
  'mild', 2.50, 'budget', NULL);

-- Preah Vihear
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Preah Vihear', 'preah-vihear', 'North',
  'Preah Vihear province protects remote Angkorian wonders: the pyramid temple of Koh Ker, the huge Preah Khan of Kompong Svay and the cliff-top Preah Vihear temple on the Dangrek escarpment. Distances are long and roads rough, so it suits adventurous travellers.',
  'November to February - dry, cooler weather for long, dusty roads.',
  '• Koh Ker is roughly 120 km from Siem Reap and can be done as a long day trip or an overnight stay.' || CHR(10) ||
  '• Check current access and border conditions before visiting Preah Vihear temple.' || CHR(10) ||
  '• Bring cash; ATMs are rare outside Tbaeng Meanchey.',
  13.8070000, 104.9800000, '/images/provinces/preah-vihear.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'preah-vihear'), 'Koh Ker Archaeological Site', 'visit',
  'A remote 10th-century capital with a seven-tier pyramid temple rising out of the forest.',
  10.00, 'comfort', 13.7783000, 104.5381000, '/images/provinces/preah-vihear.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'preah-vihear'), 'Preah Vihear Temple', 'visit',
  'A UNESCO-listed Khmer temple on a cliff edge with views across the plains.',
  10.00, 'comfort', 14.3917000, 104.6808000, '/images/provinces/preah-vihear.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'preah-vihear'), 'Preah Khan of Kompong Svay', 'visit',
  'One of the largest Khmer temple enclosures, hidden deep in the forest.',
  5.00, 'budget', 13.8700000, 104.8500000, '/images/provinces/preah-vihear.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'preah-vihear'), 'Beef Lok Lak', N'ឡុកឡាក់', 'lok lak',
  'Wok-seared beef cubes served with a peppery lime dip, fresh salad and steamed rice.',
  'Beef, oyster sauce, black pepper, lime, tomato, onion, lettuce, rice',
  'mild', 4.00, 'comfort', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'preah-vihear'), 'Grilled Beef (Sach Ko Ang)', N'សាច់គោអាំង', 'sach ko ahng',
  'Marinated beef grilled over charcoal and served with rice and a spicy lime-pepper dip.',
  'Beef, lemongrass, garlic, fish sauce, lime, black pepper, rice',
  'mild', 3.00, 'budget', NULL);

-- Prey Veng
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Prey Veng', 'prey-veng', 'Central',
  'Mekong-side rice country east of Phnom Penh, with the hilltop Angkorian site of Ba Phnom, quiet villages and the Neak Loeung bridge over the Mekong. Prey Veng is for travellers who want everyday rural Cambodia.',
  'November to March - dry weather for village cycling.',
  '• Ba Phnom is about an hour and a half east of Phnom Penh.' || CHR(10) ||
  '• The Neak Loeung bridge is a good spot for river views.' || CHR(10) ||
  '• Hire a local driver if you want to visit several villages in a day.',
  11.4840000, 105.3253000, '/images/provinces/prey-veng.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'prey-veng'), 'Ba Phnom', 'visit',
  'A sacred hill with Angkor-era ruins, a pagoda and views over the surrounding plain.',
  2.00, 'budget', 11.2890000, 105.3850000, '/images/provinces/prey-veng.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'prey-veng'), 'Neak Loeung Mekong Bridge Viewpoint', 'visit',
  'A modern bridge across the Mekong, good for river and sunset views.',
  0.00, 'budget', 11.2500000, 105.2833000, '/images/provinces/prey-veng.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'prey-veng'), 'Prey Veng Rice Paddy Cycling', 'play',
  'Cycle country roads through rice fields, villages and pagodas.',
  0.00, 'budget', 11.4840000, 105.3253000, '/images/provinces/prey-veng.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'prey-veng'), 'Kuy Teav', N'គុយទាវ', 'koy-tiao',
  'The classic Cambodian breakfast: rice noodles in a clear pork broth with herbs and a squeeze of lime.',
  'Rice noodles, pork broth, minced pork, beansprouts, spring onion, fried garlic',
  'mild', 2.50, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'prey-veng'), 'Sour Fish Soup', N'សម្លម្ជូរត្រី', 'samlor machu trei',
  'A bright, tangy soup of fish, tamarind or lime and fresh herbs, a home-cooking favourite.',
  'River fish, tamarind, lemongrass, pineapple, tomato, herbs, rice',
  'medium', 3.00, 'budget', NULL);

-- Pursat
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Pursat', 'pursat', 'Northwest',
  'Pursat blends the Tonle Sap floating village of Kampong Luong with Cardamom Mountain forests, marble carving workshops and farmland. It is a relaxed stopover between Phnom Penh and Battambang.',
  'November to March - dry weather; boat trips depend on water levels.',
  '• Boat trips to Kampong Luong vary with water level; ask your guide about timing.' || CHR(10) ||
  '• Marble workshops sell small carvings; check your bag space before you buy.' || CHR(10) ||
  '• Pursat is a convenient overnight stop on Highway 5.',
  12.5388000, 103.9192000, '/images/provinces/pursat.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'pursat'), 'Kampong Luong Floating Village', 'play',
  'Boat across the Tonle Sap to a village of floating houses, schools and shops.',
  12.00, 'comfort', 12.3600000, 104.1500000, '/images/provinces/pursat.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'pursat'), 'Pursat Marble Carving Workshops', 'visit',
  'Watch local artisans carve marble Buddhas and animals by hand.',
  0.00, 'budget', 12.5200000, 103.9200000, '/images/provinces/pursat.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'pursat'), 'Wat Bakan', 'visit',
  'A historic riverside pagoda close to Pursat town with carved decoration.',
  0.00, 'budget', 12.5350000, 103.9200000, '/images/provinces/pursat.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'pursat'), 'Grilled Fish (Trei Ang)', N'ត្រីអាំង', 'trei ahng',
  'Whole river fish grilled over charcoal and eaten wrapped in fresh leaves and herbs with a tangy dipping sauce.',
  'Freshwater fish, lemongrass, garlic, fresh herbs, lettuce, lime dipping sauce',
  'mild', 3.50, 'comfort', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'pursat'), 'Num Banh Chok', N'នំបញ្ចុក', 'nom banh chok',
  'Cool rice vermicelli piled with herbs and drenched in a fragrant fish and lemongrass gravy.',
  'Rice vermicelli, fish gravy, lemongrass, turmeric, banana flower, mint, beansprouts',
  'medium', 2.00, 'budget', NULL);

-- Ratanakiri
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Ratanakiri', 'ratanakiri', 'Northeast',
  'A remote highland province of volcanic crater lakes, waterfalls and indigenous communities such as the Tampuan and Kreung. Ban Lung is the base for swimming at Yeak Laom Lake, trekking in Virachey National Park and visiting ethnic minority villages.',
  'November to February - cooler and drier, with the best road conditions.',
  '• Visit minority villages with a local guide and ask before taking photos.' || CHR(10) ||
  '• Roads can be rough during the rainy season, May to October.' || CHR(10) ||
  '• Yeak Laom Lake is ideal for a swim; bring a towel.',
  13.7394000, 106.9873000, '/images/provinces/ratanakiri.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'ratanakiri'), 'Yeak Laom Crater Lake', 'visit',
  'A deep blue volcanic crater lake ringed by forest, perfect for swimming and walking.',
  5.00, 'budget', 13.7300000, 106.9800000, '/images/provinces/ratanakiri.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'ratanakiri'), 'Cha Ong and Ka Tieng Waterfalls', 'visit',
  'Two pretty waterfalls near Ban Lung, with walking trails and swimming holes.',
  2.00, 'budget', 13.7700000, 107.0100000, '/images/provinces/ratanakiri.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'ratanakiri'), 'Tampuan Minority Village Visit', 'visit',
  'Meet Tampuan villagers to learn about their traditions, crafts and daily life.',
  5.00, 'budget', 13.7400000, 106.9900000, '/images/provinces/ratanakiri.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'ratanakiri'), 'Virachey National Park Trek', 'play',
  'A multi-day guided trek through rainforest in one of Cambodia''s largest national parks.',
  60.00, 'premium', 14.0000000, 106.9000000, '/images/provinces/ratanakiri.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'ratanakiri'), 'Kralan', N'ក្រឡាន', 'krah-lan',
  'Sticky rice mixed with black beans and coconut milk, packed into bamboo tubes and roasted over charcoal.',
  'Sticky rice, black beans, coconut milk, salt, bamboo tube',
  'mild', 1.50, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'ratanakiri'), 'Grilled Pork (Sach Chrouk Ang)', N'សាច់ជ្រូកអាំង', 'sach chrouk ahng',
  'Marinated pork skewers grilled over charcoal and served with rice and fresh vegetables.',
  'Pork, lemongrass, garlic, palm sugar, fish sauce, rice',
  'mild', 2.50, 'budget', NULL);

-- Stung Treng
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Stung Treng', 'stung-treng', 'Northeast',
  'A quiet Mekong town near the Lao border, a gateway to river islands, Irrawaddy dolphin habitat and Mekong silk weaving. Few travellers stop here, which makes it feel peaceful and authentic.',
  'November to March - dry season for easy boat trips.',
  '• Boat trips depend on water level; ask locally about dolphins before booking.' || CHR(10) ||
  '• Stung Treng is a crossing point to Laos; check visa requirements beforehand.' || CHR(10) ||
  '• The riverfront is the best spot for sunset.',
  13.5259000, 105.9683000, '/images/provinces/stung-treng.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'stung-treng'), 'Mekong Blue Silk Weaving Centre', 'visit',
  'A weaving centre where local women make Mekong silk, with a small shop.',
  0.00, 'budget', 13.5259000, 105.9683000, '/images/provinces/stung-treng.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'stung-treng'), 'Mekong River Islands Boat Trip', 'play',
  'A boat trip through the river islands, channels and flooded forest around Stung Treng.',
  15.00, 'comfort', 13.5600000, 105.9800000, '/images/provinces/stung-treng.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'stung-treng'), 'Stung Treng Riverfront Sunset', 'visit',
  'A relaxed riverside promenade with views across the wide Mekong.',
  0.00, 'budget', 13.5259000, 105.9683000, '/images/provinces/stung-treng.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'stung-treng'), 'Sour Fish Soup', N'សម្លម្ជូរត្រី', 'samlor machu trei',
  'A bright, tangy soup of fish, tamarind or lime and fresh herbs, a home-cooking favourite.',
  'River fish, tamarind, lemongrass, pineapple, tomato, herbs, rice',
  'medium', 3.00, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'stung-treng'), 'Grilled Fish (Trei Ang)', N'ត្រីអាំង', 'trei ahng',
  'Whole river fish grilled over charcoal and eaten wrapped in fresh leaves and herbs with a tangy dipping sauce.',
  'Freshwater fish, lemongrass, garlic, fresh herbs, lettuce, lime dipping sauce',
  'mild', 3.50, 'comfort', NULL);

-- Svay Rieng
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Svay Rieng', 'svay-rieng', 'Central',
  'A flat rice-growing province on the Vietnam border that most visitors only pass through at Bavet. Slow down for village life, local markets and Mekong delta-style scenery.',
  'November to March - dry weather for cycling and village visits.',
  '• Bavet is a major border crossing to Vietnam; keep your passport and visa ready.' || CHR(10) ||
  '• Attractions are low-key; combine with Prey Veng or Phnom Penh.' || CHR(10) ||
  '• Local markets are the best place to try regional snacks.',
  11.0877000, 105.7993000, '/images/provinces/svay-rieng.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'svay-rieng'), 'Svay Rieng Provincial Market', 'visit',
  'A bustling market with fresh produce, street snacks and everyday local life.',
  0.00, 'budget', 11.0877000, 105.7993000, '/images/provinces/svay-rieng.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'svay-rieng'), 'Svay Rieng Rice Paddy and Village Cycling', 'play',
  'Cycle quiet roads through rice paddies, small villages and pagodas.',
  0.00, 'budget', 11.0900000, 105.8000000, '/images/provinces/svay-rieng.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'svay-rieng'), 'Bavet Border Town', 'visit',
  'A busy border town with markets, casinos and Cambodia-Vietnam trade.',
  0.00, 'budget', 11.0680000, 106.1280000, '/images/provinces/svay-rieng.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'svay-rieng'), 'Bai Sach Chrouk', N'បាយសាច់ជ្រូក', 'bai sach chrouk',
  'Fragrant broken rice topped with caramelised grilled pork and pickled vegetables - a street-side staple.',
  'Broken rice, pork, palm sugar, garlic, fish sauce, pickled cucumber and carrot',
  'mild', 2.00, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'svay-rieng'), 'Num Banh Chok', N'នំបញ្ចុក', 'nom banh chok',
  'Cool rice vermicelli piled with herbs and drenched in a fragrant fish and lemongrass gravy.',
  'Rice vermicelli, fish gravy, lemongrass, turmeric, banana flower, mint, beansprouts',
  'medium', 2.00, 'budget', NULL);

-- Takeo
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Takeo', 'takeo', 'Central',
  'South of Phnom Penh, Takeo is the cradle of ancient Funan, with the hilltop temple of Phnom Chisor, the lakeside temples of Tonle Bati and the archaeological site of Phnom Da. Easy half-day trips from the capital.',
  'November to March - dry weather for temple visits.',
  '• Phnom Chisor has about 400 steps; go in the morning or late afternoon.' || CHR(10) ||
  '• Tonle Bati is busy on weekends with local picnickers; weekdays are quieter.' || CHR(10) ||
  '• Combine Takeo temples with a lunch of fresh fish by the lake.',
  10.9908000, 104.7849000, '/images/provinces/takeo.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'takeo'), 'Tonle Bati and Ta Prohm Bati', 'visit',
  'A peaceful lake with small Angkorian temples and local picnic huts.',
  5.00, 'budget', 11.2993000, 104.8003000, '/images/provinces/takeo.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'takeo'), 'Phnom Chisor', 'visit',
  'A hilltop temple reached by a long stairway, with views across rice fields.',
  3.00, 'budget', 11.2058000, 104.9500000, '/images/provinces/takeo.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'takeo'), 'Phnom Da and Angkor Borei', 'visit',
  'Ancient Funan-era sites and a small museum near the Vietnamese border.',
  5.00, 'budget', 10.9833000, 104.9667000, '/images/provinces/takeo.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'takeo'), 'Sour Fish Soup', N'សម្លម្ជូរត្រី', 'samlor machu trei',
  'A bright, tangy soup of fish, tamarind or lime and fresh herbs, a home-cooking favourite.',
  'River fish, tamarind, lemongrass, pineapple, tomato, herbs, rice',
  'medium', 3.00, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'takeo'), 'Bai Sach Chrouk', N'បាយសាច់ជ្រូក', 'bai sach chrouk',
  'Fragrant broken rice topped with caramelised grilled pork and pickled vegetables - a street-side staple.',
  'Broken rice, pork, palm sugar, garlic, fish sauce, pickled cucumber and carrot',
  'mild', 2.00, 'budget', NULL);

-- Tboung Khmum
INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
VALUES (
  'Tboung Khmum', 'tboung-khmum', 'Central',
  'Cambodia''s newest province, created in 2013 from Kampong Cham, covering rubber plantations, Mekong villages and a quiet border region with Vietnam. Most travellers pass through on the way to Kratie.',
  'November to March - dry weather for exploring by car or motorbike.',
  '• Suong is a major road junction; buses from Phnom Penh to Kratie pass through.' || CHR(10) ||
  '• Rubber plantations are worked in the morning; ask locals before visiting.' || CHR(10) ||
  '• Services are basic outside Suong, so carry cash.',
  11.9172000, 105.6555000, '/images/provinces/tboung-khmum.jpg'
);

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'tboung-khmum'), 'Chup Rubber Plantation', 'visit',
  'Rows of rubber trees stretching to the horizon, one of Cambodia''s most famous plantation areas.',
  0.00, 'budget', 11.8400000, 105.5400000, '/images/provinces/tboung-khmum.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'tboung-khmum'), 'Suong Town Market', 'visit',
  'A busy junction market with street food and local goods.',
  0.00, 'budget', 11.9172000, 105.6555000, '/images/provinces/tboung-khmum.jpg');

INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'tboung-khmum'), 'Tboung Khmum Mekong Village Cycling', 'play',
  'Cycle quiet roads along the Mekong through villages and fields.',
  0.00, 'budget', 11.9500000, 105.6700000, '/images/provinces/tboung-khmum.jpg');

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'tboung-khmum'), 'Kuy Teav', N'គុយទាវ', 'koy-tiao',
  'The classic Cambodian breakfast: rice noodles in a clear pork broth with herbs and a squeeze of lime.',
  'Rice noodles, pork broth, minced pork, beansprouts, spring onion, fried garlic',
  'mild', 2.50, 'budget', NULL);

INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
VALUES ((SELECT id FROM provinces WHERE slug = 'tboung-khmum'), 'Bai Sach Chrouk', N'បាយសាច់ជ្រូក', 'bai sach chrouk',
  'Fragrant broken rice topped with caramelised grilled pork and pickled vegetables - a street-side staple.',
  'Broken rice, pork, palm sugar, garlic, fish sauce, pickled cucumber and carrot',
  'mild', 2.00, 'budget', NULL);

COMMIT;