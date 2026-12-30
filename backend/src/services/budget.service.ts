import { query } from '../config/db';
import type { BudgetTier, FoodRow, HotelRow, PlaceRow } from '../types';
import { buildItinerary, type ItineraryPlan, type ProvinceGeo } from './itinerary.service';

export const KHR_RATE = 4000;

const TIER_LABELS: Record<BudgetTier, string> = {
  budget: 'Budget Backpacker',
  comfort: 'Comfort Explorer',
  premium: 'Premium Traveler',
};

const HOTEL_NIGHTLY_USD: Record<BudgetTier, number> = {
  budget: 12,
  comfort: 35,
  premium: 90,
};

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function classifyTier(dailyBudgetUsd: number): BudgetTier {
  if (dailyBudgetUsd < 35) return 'budget';
  if (dailyBudgetUsd <= 80) return 'comfort';
  return 'premium';
}

export function tierLabel(tier: BudgetTier): string {
  return TIER_LABELS[tier];
}

export interface BudgetInput {
  totalBudgetUsd: number;
  days: number;
  includeHotel: boolean;
  provinceSlug?: string;
  secondProvinceSlug?: string;
}

export interface SpendingLine {
  percent: number;
  usd: number;
  khr: number;
}

export interface BudgetRecommendation {
  tier: BudgetTier;
  tierLabel: string;
  totalBudgetUsd: number;
  days: number;
  includeHotel: boolean;
  dailyBudgetUsd: number;
  dailyBudgetKhr: number;
  hotelNightlyUsd: number;
  hotelReserveUsd: number;
  spendableDailyUsd: number;
  breakdown: {
    food: SpendingLine;
    activities: SpendingLine;
    transport: SpendingLine;
  };
  recommendedPlaces: PlaceRow[];
  recommendedFoods: FoodRow[];
  itinerary: ItineraryPlan;
}

const PLACE_SELECT = `
  SELECT p.id,
         p.province_id AS "provinceId",
         pr.name AS "provinceName",
         pr.slug AS "provinceSlug",
         p.name,
         p.category,
         p.description,
         p.entry_fee_usd AS "entryFeeUsd",
         p.budget_tier AS "budgetTier",
         p.latitude,
         p.longitude,
         p.image_url AS "imageUrl"
  FROM places p
  JOIN provinces pr ON pr.id = p.province_id
`;

const FOOD_SELECT = `
  SELECT f.id,
         f.province_id AS "provinceId",
         pr.name AS "provinceName",
         pr.slug AS "provinceSlug",
         f.name,
         f.khmer_name AS "khmerName",
         f.pronunciation,
         f.description,
         f.ingredients,
         f.spice_level AS "spiceLevel",
         f.avg_price_usd AS "avgPriceUsd",
         f.budget_tier AS "budgetTier",
         f.image_url AS "imageUrl"
  FROM local_foods f
  JOIN provinces pr ON pr.id = f.province_id
`;

const PROVINCE_SELECT = `
  SELECT id,
         name,
         slug,
         latitude,
         longitude,
         travel_tips AS "travelTips"
  FROM provinces
`;

const HOTEL_SELECT = `
  SELECT id,
         province_id AS "provinceId",
         name,
         budget_tier AS "budgetTier",
         nightly_usd AS "nightlyUsd",
         lodging_type AS "lodgingType",
         description
  FROM hotels
`;

// Used when 04_lodging_types.sql has not been run yet.
const HOTEL_SELECT_LEGACY = HOTEL_SELECT.replace('lodging_type AS "lodgingType"', "'hotel' AS \"lodgingType\"");

export async function buildRecommendation(input: BudgetInput): Promise<BudgetRecommendation> {
  const dailyBudgetUsd = round2(input.totalBudgetUsd / input.days);
  const tier = classifyTier(dailyBudgetUsd);
  const hotelNightlyUsd = HOTEL_NIGHTLY_USD[tier];
  const hotelReserveUsd = input.includeHotel
    ? round2(Math.min(hotelNightlyUsd, dailyBudgetUsd * 0.5))
    : 0;
  const spendableDailyUsd = round2(dailyBudgetUsd - hotelReserveUsd);

  const line = (percent: number): SpendingLine => {
    const usd = round2((spendableDailyUsd * percent) / 100);
    return { percent, usd, khr: Math.round(usd * KHR_RATE) };
  };

  const breakdown = {
    food: line(40),
    activities: line(35),
    transport: line(25),
  };

  const [provinces, places, foods] = await Promise.all([
    query<ProvinceGeo>(PROVINCE_SELECT),
    query<PlaceRow>(PLACE_SELECT),
    query<FoodRow>(FOOD_SELECT),
  ]);
  // Older databases may not have run 03_hotels.sql yet; fall back to generic room advice.
  const hotels = input.includeHotel ? await query<HotelRow>(HOTEL_SELECT)
        .catch(() => query<HotelRow>(HOTEL_SELECT_LEGACY))
        .catch(() => [] as HotelRow[]) : [];

  const chosen = [...new Set([input.provinceSlug, input.secondProvinceSlug].filter(Boolean))] as string[];
  const itinerary = buildItinerary({
    tier,
    totalBudgetUsd: input.totalBudgetUsd,
    days: input.days,
    includeHotel: input.includeHotel,
    hotelReserveUsd,
    foodDailyUsd: breakdown.food.usd,
    activitiesDailyUsd: breakdown.activities.usd,
    transportDailyUsd: breakdown.transport.usd,
    // Stay in the chosen province; an unknown slug falls back to all of Cambodia.
    provinces: provinces.some((p) => chosen.includes(p.slug))
      ? provinces.filter((p) => chosen.includes(p.slug))
      : provinces,
    visitAll: chosen.length === 2,
    places,
    foods,
    hotels,
  });

  // The "six picks" are now simply the first three places and dishes of the itinerary,
  // so what the user sees in the summary always matches the day-by-day plan.
  const placeById = new Map(places.map((place) => [place.id, place]));
  const foodById = new Map(foods.map((food) => [food.id, food]));
  const stepsOf = itinerary.days.flatMap((day) => day.steps);
  const unique = <T extends { id: number }>(items: (T | undefined)[]): T[] => {
    const seen = new Set<number>();
    return items.filter((item): item is T => {
      if (!item || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  };
  const recommendedPlaces = unique(stepsOf.map((step) => (step.placeId ? placeById.get(step.placeId) : undefined))).slice(0, 3);
  const recommendedFoods = unique(stepsOf.map((step) => (step.foodId ? foodById.get(step.foodId) : undefined))).slice(0, 3);

  return {
    tier,
    tierLabel: tierLabel(tier),
    totalBudgetUsd: round2(input.totalBudgetUsd),
    days: input.days,
    includeHotel: input.includeHotel,
    dailyBudgetUsd,
    dailyBudgetKhr: Math.round(dailyBudgetUsd * KHR_RATE),
    hotelNightlyUsd,
    hotelReserveUsd,
    spendableDailyUsd,
    breakdown,
    recommendedPlaces,
    recommendedFoods,
    itinerary,
  };
}