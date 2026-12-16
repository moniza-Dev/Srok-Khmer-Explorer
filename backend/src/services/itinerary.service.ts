import type { BudgetTier, FoodRow, HotelRow, LodgingType, PlaceRow } from '../types';

/**
 * Turns a budget into a concrete day-by-day plan: which province to be in, what to eat
 * at each meal, which places to visit, how to get there and what it should cost.
 * Prices that are not stored in the database (rides, buses, rooms) are ESTIMATES and are
 * labelled that way in the UI.
 */

export interface ProvinceGeo {
  id: number;
  name: string;
  slug: string;
  latitude: number;
  longitude: number;
  travelTips: string;
}

export type StepKind = 'meal' | 'place' | 'transit' | 'stay' | 'free';
export type StepSlot = 'breakfast' | 'morning' | 'lunch' | 'afternoon' | 'dinner' | 'evening' | 'transit' | 'stay';

export interface StepTravel {
  mode: string;
  km: number;
  usd: number;
  from: string;
}

export interface ItineraryStep {
  kind: StepKind;
  slot: StepSlot;
  title: string;
  detail: string;
  costUsd: number;
  placeId?: number;
  foodId?: number;
  category?: 'visit' | 'play';
  khmerName?: string;
  pronunciation?: string;
  mapUrl?: string;
  travel?: StepTravel;
  lodgingType?: LodgingType;
  alternative?: { name: string; lodgingType: LodgingType; nightlyUsd: number; mapUrl: string };
}

export interface ItineraryDay {
  day: number;
  provinceName: string;
  provinceSlug: string;
  isTravelDay: boolean;
  headline: string;
  steps: ItineraryStep[];
  tips: string[];
  costs: { activities: number; food: number; transport: number; stay: number; total: number };
}

export interface ItineraryRouteLeg {
  provinceName: string;
  provinceSlug: string;
  days: number;
}

export interface ItineraryPlan {
  route: ItineraryRouteLeg[];
  days: ItineraryDay[];
  estimatedTotalUsd: number;
  bufferUsd: number;
  overBudget: boolean;
  notes: string[];
}

export interface ItineraryInput {
  tier: BudgetTier;
  totalBudgetUsd: number;
  days: number;
  includeHotel: boolean;
  hotelReserveUsd: number;
  foodDailyUsd: number;
  activitiesDailyUsd: number;
  transportDailyUsd: number;
  provinces: ProvinceGeo[];
  places: PlaceRow[];
  foods: FoodRow[];
  hotels?: HotelRow[];
}

const TIER_ORDER: BudgetTier[] = ['budget', 'comfort', 'premium'];

const INTERCITY: Record<BudgetTier, { mode: string; perKm: number; min: number }> = {
  budget: { mode: 'Bus', perKm: 0.035, min: 3 },
  comfort: { mode: 'VIP minivan', perKm: 0.06, min: 6 },
  premium: { mode: 'Private car with driver', perKm: 0.14, min: 25 },
};

const LOCAL_RIDE: Record<BudgetTier, { mode: string; perKm: number; min: number }> = {
  budget: { mode: 'Tuk-tuk (agree the price first)', perKm: 0.7, min: 1.5 },
  comfort: { mode: 'Tuk-tuk or Grab', perKm: 0.9, min: 2 },
  premium: { mode: 'Private car', perKm: 1.2, min: 5 },
};

const ROOM_TYPE: Record<BudgetTier, string> = {
  budget: 'guesthouse or hostel room',
  comfort: 'air-conditioned hotel room',
  premium: 'boutique hotel room',
};

const ROAD_FACTOR = 1.3;
const MEAL_WEIGHT = { breakfast: 0.2, lunch: 0.35, dinner: 0.45 } as const;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function roundHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

function tierDistance(a: BudgetTier, b: BudgetTier): number {
  return Math.abs(TIER_ORDER.indexOf(a) - TIER_ORDER.indexOf(b));
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

const MORNING_HINT = /dawn|sunrise|morning/i;
const EVENING_HINT = /dusk|sunset|evening|after dark|night|late afternoon|golden/i;

/** 0 = best early, 1 = anytime, 2 = best late in the day. */
function timeOfDayScore(place: PlaceRow): number {
  const text = `${place.name} ${place.description}`;
  if (MORNING_HINT.test(text)) return 0;
  if (EVENING_HINT.test(text)) return 2;
  return 1;
}

function pinUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

function directionsUrl(from: { latitude: number; longitude: number }, to: { latitude: number; longitude: number }): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${from.latitude},${from.longitude}&destination=${to.latitude},${to.longitude}`;
}

function tipLines(raw: string): string[] {
  return (raw ?? '')
    .split(/\r?\n/)
    .map((line) => line.replace(/^[•\-\s]+/, '').trim())
    .filter(Boolean);
}

function intercity(tier: BudgetTier, km: number) {
  const profile = INTERCITY[tier];
  const roadKm = Math.round(km * ROAD_FACTOR);
  return {
    mode: profile.mode,
    roadKm,
    hours: Math.max(1, Math.round((roadKm / 45) * 2) / 2),
    usd: roundHalf(Math.max(profile.min, roadKm * profile.perKm)),
  };
}

function localRide(tier: BudgetTier, km: number): { mode: string; km: number; usd: number } {
  const profile = LOCAL_RIDE[tier];
  const roadKm = Math.max(0.5, Math.round(km * ROAD_FACTOR * 10) / 10);
  if (roadKm < 1.2) return { mode: 'Walk', km: roadKm, usd: 0 };
  return { mode: profile.mode, km: roadKm, usd: roundHalf(Math.max(profile.min, roadKm * profile.perKm)) };
}

/** Which provinces to visit, in a sensible travel order. */
function chooseRoute(input: ItineraryInput): ProvinceGeo[] {
  const { provinces, places, foods, days, tier, activitiesDailyUsd, transportDailyUsd } = input;
  const usable = provinces.filter((province) => places.some((place) => place.provinceId === province.id));
  if (usable.length === 0) return [];

  const feeCeiling = Math.max(activitiesDailyUsd * 1.5, 0);
  const scored = usable
    .map((province) => {
      const affordable = places.filter((p) => p.provinceId === province.id && p.entryFeeUsd <= feeCeiling).length;
      const foodCount = foods.filter((f) => f.provinceId === province.id).length;
      const gateway = province.slug === 'siem-reap' || province.slug === 'phnom-penh' ? 0.5 : 0;
      return { province, score: affordable + foodCount * 0.5 + gateway };
    })
    .sort((a, b) => b.score - a.score);

  // Each province has roughly three days of picks, so longer trips spread across more of them.
  let wanted = Math.min(Math.ceil(days / 3), 4);
  wanted = Math.min(wanted, usable.length);

  const order = (count: number): ProvinceGeo[] => {
    const picked = scored.slice(0, count).map((entry) => entry.province);
    const start = picked.find((p) => p.slug === 'phnom-penh') ?? picked.find((p) => p.slug === 'siem-reap') ?? picked[0]!;
    const route = [start];
    const left = picked.filter((p) => p.id !== start.id);
    while (left.length > 0) {
      const last = route[route.length - 1]!;
      left.sort(
        (a, b) =>
          haversineKm(last.latitude, last.longitude, a.latitude, a.longitude) -
          haversineKm(last.latitude, last.longitude, b.latitude, b.longitude),
      );
      route.push(left.shift()!);
    }
    return route;
  };

  // Do not let bus/car transfers eat more than half of the whole transport allowance.
  let route = order(wanted);
  while (route.length > 1) {
    let transit = 0;
    for (let i = 1; i < route.length; i += 1) {
      const a = route[i - 1]!;
      const b = route[i]!;
      transit += intercity(tier, haversineKm(a.latitude, a.longitude, b.latitude, b.longitude)).usd;
    }
    if (transit <= transportDailyUsd * days * 0.5) break;
    wanted -= 1;
    route = order(wanted);
  }
  return route;
}

function splitDays(total: number, parts: number): number[] {
  const base = Math.floor(total / parts);
  const extra = total % parts;
  return Array.from({ length: parts }, (_, index) => base + (index < extra ? 1 : 0));
}

export function buildItinerary(input: ItineraryInput): ItineraryPlan {
  const { tier, days, includeHotel, hotelReserveUsd, foodDailyUsd, activitiesDailyUsd, places, foods } = input;
  const route = chooseRoute(input);

  if (route.length === 0) {
    return { route: [], days: [], estimatedTotalUsd: 0, bufferUsd: input.totalBudgetUsd, overBudget: false, notes: [] };
  }

  const allocation = splitDays(days, route.length);
  const usedPlaces = new Set<number>();
  const usedFoods = new Set<number>();
  const planDays: ItineraryDay[] = [];
  let activityPot = 0;
  let transportPot = 0;
  let dayNumber = 0;

  route.forEach((province, legIndex) => {
    const previous = legIndex > 0 ? route[legIndex - 1]! : null;
    const center = { latitude: province.latitude, longitude: province.longitude };
    const tips = tipLines(province.travelTips);
    const provincePlaces = shuffle(places.filter((p) => p.provinceId === province.id)).sort((a, b) => {
      const byTier = tierDistance(a.budgetTier, tier) - tierDistance(b.budgetTier, tier);
      if (byTier !== 0) return byTier;
      return tier === 'premium' ? b.entryFeeUsd - a.entryFeeUsd : a.entryFeeUsd - b.entryFeeUsd;
    });
    const provinceFoods = shuffle(foods.filter((f) => f.provinceId === province.id));
    // Stays that fit: never more than one tier from the traveler, within the nightly reserve, best room first.
    const stays = (input.hotels ?? [])
      .filter((h) => h.provinceId === province.id && h.nightlyUsd <= hotelReserveUsd + 0.001 && tierDistance(h.budgetTier, tier) <= 1)
      .sort((a, b) => tierDistance(a.budgetTier, tier) - tierDistance(b.budgetTier, tier) || b.nightlyUsd - a.nightlyUsd);
    const hotel = stays[0];
    // Offer one alternative, preferably a different kind (e.g. a homestay next to a hotel).
    const other = hotel
      ? (stays.find((h) => h.lodgingType !== hotel.lodgingType) ?? stays.find((h) => h.id !== hotel.id))
      : undefined;

    for (let i = 0; i < allocation[legIndex]!; i += 1) {
      dayNumber += 1;
      const isTravelDay = i === 0 && previous !== null;
      const steps: ItineraryStep[] = [];
      const usedToday = new Set<number>();
      const costs = { activities: 0, food: 0, transport: 0, stay: 0, total: 0 };

      const mealStep = (slot: 'breakfast' | 'lunch' | 'dinner', label: string): ItineraryStep => {
        const cap = foodDailyUsd * MEAL_WEIGHT[slot];
        const candidates = provinceFoods
          .filter((f) => f.avgPriceUsd <= cap + 0.001)
          .sort((a, b) => {
            const today = Number(usedToday.has(a.id)) - Number(usedToday.has(b.id));
            if (today !== 0) return today;
            const unused = Number(usedFoods.has(a.id)) - Number(usedFoods.has(b.id));
            if (unused !== 0) return unused;
            return slot === 'breakfast' ? a.avgPriceUsd - b.avgPriceUsd : b.avgPriceUsd - a.avgPriceUsd;
          });
        const dish = candidates[0];
        if (!dish) {
          const spend = Math.min(cap, Math.max(0.5, roundHalf(cap * 0.8)));
          costs.food += spend;
          return {
            kind: 'meal',
            slot,
            title: `${label}: local market or street stall in ${province.name}`,
            detail: `Pick a busy stall, order the rice or noodle dish of the day and keep it to about $${spend}.`,
            costUsd: spend,
          };
        }
        usedFoods.add(dish.id);
        usedToday.add(dish.id);
        costs.food += dish.avgPriceUsd;
        return {
          kind: 'meal',
          slot,
          title: `${label}: ${dish.name}`,
          detail: `${dish.description} Ask for it by name and show the Khmer text if needed.`,
          costUsd: dish.avgPriceUsd,
          foodId: dish.id,
          khmerName: dish.khmerName,
          pronunciation: dish.pronunciation,
        };
      };

      // Places for today. Fees come out of the activity allowance and rides out of the
      // transport allowance (both roll over between days), so the plan never overspends.
      activityPot += activitiesDailyUsd;
      transportPot += input.transportDailyUsd;

      let transitUsd = 0;
      if (isTravelDay && previous) {
        transitUsd = intercity(tier, haversineKm(previous.latitude, previous.longitude, province.latitude, province.longitude)).usd;
        transportPot -= transitUsd;
      }

      const wantPlaces = isTravelDay ? 1 : 2;
      const todaysPlaces: PlaceRow[] = [];
      let outbound = 0;
      let position = { latitude: center.latitude, longitude: center.longitude };
      const rideCost = (fromLat: number, fromLng: number, place: PlaceRow) =>
        localRide(tier, haversineKm(fromLat, fromLng, place.latitude, place.longitude)).usd;

      while (todaysPlaces.length < wantPlaces) {
        const open = provincePlaces.filter((p) => {
          if (usedPlaces.has(p.id) || p.entryFeeUsd > activityPot + 0.001) return false;
          const there = rideCost(position.latitude, position.longitude, p);
          const back = rideCost(p.latitude, p.longitude, { ...p, latitude: center.latitude, longitude: center.longitude });
          return outbound + there + back <= transportPot + 0.001;
        });
        if (open.length === 0) break;
        let next = open[0]!;
        const anchor = todaysPlaces[0];
        if (anchor) {
          next = open
            .slice(0, 4)
            .sort(
              (a, b) =>
                haversineKm(anchor.latitude, anchor.longitude, a.latitude, a.longitude) -
                haversineKm(anchor.latitude, anchor.longitude, b.latitude, b.longitude),
            )[0]!;
        }
        outbound += rideCost(position.latitude, position.longitude, next);
        position = { latitude: next.latitude, longitude: next.longitude };
        usedPlaces.add(next.id);
        activityPot -= next.entryFeeUsd;
        todaysPlaces.push(next);
      }

      // Early-day places first, sunset and night activities last.
      todaysPlaces.sort((a, b) => timeOfDayScore(a) - timeOfDayScore(b));

      const placeStep = (place: PlaceRow, slot: 'morning' | 'afternoon', from: { name: string; latitude: number; longitude: number }): ItineraryStep => {
        const km = haversineKm(from.latitude, from.longitude, place.latitude, place.longitude);
        const ride = localRide(tier, km);
        costs.activities += place.entryFeeUsd;
        costs.transport += ride.usd;
        return {
          kind: 'place',
          slot,
          title: place.name,
          detail: place.description,
          costUsd: place.entryFeeUsd,
          placeId: place.id,
          category: place.category,
          mapUrl: pinUrl(place.latitude, place.longitude),
          travel: { mode: ride.mode, km: ride.km, usd: ride.usd, from: from.name },
        };
      };

      const hub = { name: includeHotel ? 'your hotel' : `central ${province.name}`, ...center };
      steps.push(mealStep('breakfast', 'Breakfast'));

      if (isTravelDay && previous) {
        const trip = intercity(tier, haversineKm(previous.latitude, previous.longitude, province.latitude, province.longitude));
        costs.transport += trip.usd;
        steps.push({
          kind: 'transit',
          slot: 'transit',
          title: `Travel from ${previous.name} to ${province.name}`,
          detail: `${trip.mode}, roughly ${trip.hours} hours (about ${trip.roadKm} km). Book it the day before or ask your hotel to arrange it, and leave in the morning.`,
          costUsd: trip.usd,
          mapUrl: directionsUrl(previous, province),
        });
      }

      let cursor = hub;
      const morning = isTravelDay ? null : todaysPlaces[0];
      const afternoon = isTravelDay ? todaysPlaces[0] : todaysPlaces[1];

      if (morning) {
        steps.push(placeStep(morning, 'morning', cursor));
        cursor = { name: morning.name, latitude: morning.latitude, longitude: morning.longitude };
      }
      steps.push(mealStep('lunch', 'Lunch'));
      if (afternoon) {
        steps.push(placeStep(afternoon, 'afternoon', cursor));
        cursor = { name: afternoon.name, latitude: afternoon.latitude, longitude: afternoon.longitude };
      }
      if (!morning && !afternoon) {
        steps.push({
          kind: 'free',
          slot: 'afternoon',
          title: `Free time in ${province.name}`,
          detail: 'You have already seen every pick we have for this province. Walk a local market or the riverfront, or rest.',
          costUsd: 0,
        });
      }

      // Ride back to the hotel area at the end of the day.
      if (cursor !== hub && (morning || afternoon)) {
        const back = localRide(tier, haversineKm(cursor.latitude, cursor.longitude, center.latitude, center.longitude));
        costs.transport += back.usd;
      }

      steps.push(mealStep('dinner', 'Dinner'));

      if (includeHotel) {
        if (hotel) {
          costs.stay = hotel.nightlyUsd;
          steps.push({
            kind: 'stay',
            slot: 'stay',
            title: `Sleep at ${hotel.name}`,
            detail: `${hotel.description} About $${hotel.nightlyUsd} a night, so check the current rate before you book.${
              hotel.lodgingType === 'homestay' ? ' Meals are often included, so ask when you book.' : ''
            }`,
            costUsd: hotel.nightlyUsd,
            lodgingType: hotel.lodgingType,
            alternative: other
              ? {
                  name: other.name,
                  lodgingType: other.lodgingType,
                  nightlyUsd: other.nightlyUsd,
                  mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${other.name} ${province.name} Cambodia`)}`,
                }
              : undefined,
            mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hotel.name} ${province.name} Cambodia`)}`,
          });
        } else {
          costs.stay = hotelReserveUsd;
          steps.push({
            kind: 'stay',
            slot: 'stay',
            title: `Sleep in ${province.name}`,
            detail: `Book a ${ROOM_TYPE[tier]} for about $${hotelReserveUsd} a night. Choose one near the centre so rides stay short.`,
            costUsd: hotelReserveUsd,
          });
        }
      }

      transportPot -= costs.transport - transitUsd;

      // Local dishes are cheap, so most of the food allowance is usually left over.
      // Move it to activities and rides (35:25 split) so it buys more of the trip.
      const foodLeft = Math.max(0, foodDailyUsd - costs.food);
      activityPot += foodLeft * 0.58;
      transportPot += foodLeft * 0.42;

      costs.activities = round2(costs.activities);
      costs.food = round2(costs.food);
      costs.transport = round2(costs.transport);
      costs.total = round2(costs.activities + costs.food + costs.transport + costs.stay);

      const headline = isTravelDay
        ? `Travel day: ${previous!.name} to ${province.name}`
        : `Explore ${province.name}`;

      planDays.push({
        day: dayNumber,
        provinceName: province.name,
        provinceSlug: province.slug,
        isTravelDay,
        headline,
        steps,
        tips: i === 0 ? tips.slice(0, 3) : [],
        costs,
      });
    }
  });

  const estimatedTotalUsd = round2(planDays.reduce((sum, day) => sum + day.costs.total, 0));
  const bufferUsd = round2(input.totalBudgetUsd - estimatedTotalUsd);
  const notes = [
    'Entry fees, dish prices and hotel rates come from our database but can change. Rides and bus transfers are estimates, so confirm prices before you pay.',
  ];
  if (bufferUsd < 0) {
    notes.push(`This plan is about $${Math.abs(bufferUsd).toFixed(2)} over your budget. Remove one paid place or choose cheaper rides to get back under.`);
  }

  return {
    route: route.map((province, index) => ({
      provinceName: province.name,
      provinceSlug: province.slug,
      days: allocation[index]!,
    })),
    days: planDays,
    estimatedTotalUsd,
    bufferUsd,
    overBudget: bufferUsd < 0,
    notes,
  };
}
