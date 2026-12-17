export type UserRole = 'admin' | 'tourist';
export type BudgetTier = 'budget' | 'comfort' | 'premium';
export type PlaceCategory = 'visit' | 'play';
export type SpiceLevel = 'mild' | 'medium' | 'spicy';
export type TripItemType = 'place' | 'food';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface Province {
  id: number;
  name: string;
  slug: string;
  region: string;
  description: string;
  bestSeason: string;
  travelTips: string;
  latitude: number;
  longitude: number;
  imageUrl: string | null;
  visitCount?: number;
  playCount?: number;
  foodCount?: number;
}

export interface Place {
  id: number;
  provinceId: number;
  provinceName?: string;
  provinceSlug?: string;
  name: string;
  category: PlaceCategory;
  popularity: 'famous' | 'hidden';
  description: string;
  entryFeeUsd: number;
  budgetTier: BudgetTier;
  latitude: number;
  longitude: number;
  imageUrl: string | null;
}

export interface LocalFood {
  id: number;
  provinceId: number;
  provinceName?: string;
  provinceSlug?: string;
  name: string;
  khmerName: string;
  pronunciation: string;
  description: string;
  ingredients: string;
  spiceLevel: SpiceLevel;
  avgPriceUsd: number;
  budgetTier: BudgetTier;
  imageUrl: string | null;
}

export interface ProvinceDetail {
  province: Province;
  placesToVisit: Place[];
  thingsToDo: Place[];
  foods: LocalFood[];
}

export interface SearchResults {
  query: string;
  places: Place[];
  foods: LocalFood[];
}

export interface SpendingLine {
  percent: number;
  usd: number;
  khr: number;
}

export interface BudgetSplit {
  food: SpendingLine;
  activities: SpendingLine;
  transport: SpendingLine;
}

export type ItineraryStepKind = 'meal' | 'place' | 'transit' | 'stay' | 'free';
export type ItineraryStepSlot =
  | 'breakfast'
  | 'morning'
  | 'lunch'
  | 'afternoon'
  | 'dinner'
  | 'evening'
  | 'transit'
  | 'stay';

export interface ItineraryStep {
  kind: ItineraryStepKind;
  slot: ItineraryStepSlot;
  title: string;
  detail: string;
  costUsd: number;
  placeId?: number;
  foodId?: number;
  category?: PlaceCategory;
  khmerName?: string;
  pronunciation?: string;
  mapUrl?: string;
  travel?: { mode: string; km: number; usd: number; from: string };
  lodgingType?: 'hotel' | 'guesthouse' | 'homestay' | 'resort';
  alternative?: { name: string; lodgingType: 'hotel' | 'guesthouse' | 'homestay' | 'resort'; nightlyUsd: number; mapUrl: string };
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

export interface ItineraryPlan {
  route: { provinceName: string; provinceSlug: string; days: number }[];
  days: ItineraryDay[];
  estimatedTotalUsd: number;
  bufferUsd: number;
  overBudget: boolean;
  notes: string[];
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
  breakdown: BudgetSplit;
  recommendedPlaces: Place[];
  recommendedFoods: LocalFood[];
  itinerary: ItineraryPlan;
}

export interface TripItem {
  id: number;
  itemType: TripItemType;
  itemId: number;
  dayNumber: number;
  itemName: string | null;
  khmerName: string | null;
  pronunciation: string | null;
  imageUrl: string | null;
}

export interface SavedTrip {
  id: number;
  tripName: string;
  totalBudgetUsd: number;
  days: number;
  includeHotel: boolean;
  createdAt: string;
  itemCount?: number;
  items?: TripItem[];
}

export interface MapMarker {
  id: number | string;
  name: string;
  lat: number;
  lng: number;
  kind: 'province' | 'place' | 'food';
  href?: string;
  sublabel?: string;
}
