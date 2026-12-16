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

export interface ProvinceRow {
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

export interface PlaceRow {
  id: number;
  provinceId: number;
  provinceName?: string;
  provinceSlug?: string;
  name: string;
  category: PlaceCategory;
  description: string;
  entryFeeUsd: number;
  budgetTier: BudgetTier;
  latitude: number;
  longitude: number;
  imageUrl: string | null;
}

export interface FoodRow {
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

export type LodgingType = 'hotel' | 'guesthouse' | 'homestay' | 'resort';

export interface HotelRow {
  id: number;
  provinceId: number;
  name: string;
  budgetTier: BudgetTier;
  nightlyUsd: number;
  lodgingType: LodgingType;
  description: string;
}

export interface SavedTripRow {
  id: number;
  tripName: string;
  totalBudgetUsd: number;
  days: number;
  includeHotel: number;
  createdAt: string;
  itemCount?: number;
}

export interface TripItemRow {
  id: number;
  itemType: TripItemType;
  itemId: number;
  dayNumber: number;
  itemName: string | null;
  khmerName: string | null;
  pronunciation: string | null;
  imageUrl: string | null;
}
