// All 25 provincial-level divisions of Cambodia (24 provinces + the capital Phnom Penh).
export const CAMBODIA_PROVINCES: string[] = [
  'Banteay Meanchey',
  'Battambang',
  'Kampong Cham',
  'Kampong Chhnang',
  'Kampong Speu',
  'Kampong Thom',
  'Kampot',
  'Kandal',
  'Kep',
  'Koh Kong',
  'Kratie',
  'Mondulkiri',
  'Oddar Meanchey',
  'Pailin',
  'Phnom Penh',
  'Preah Sihanouk',
  'Preah Vihear',
  'Prey Veng',
  'Pursat',
  'Ratanakiri',
  'Siem Reap',
  'Stung Treng',
  'Svay Rieng',
  'Takeo',
  'Tboung Khmum',
];

// Where our guide groups provinces differently from the official list, e.g. Koh Rong is an
// island of Preah Sihanouk province. Maps a province to the name used in the search data.
export const PROVINCE_SEARCH_ALIAS: Record<string, string> = {
  'preah sihanouk': 'Koh Rong',
};

export function provinceSearchTerm(name: string): string {
  return PROVINCE_SEARCH_ALIAS[name.trim().toLowerCase()] ?? name.trim();
}

export function isCambodiaProvince(name: string): boolean {
  const value = name.trim().toLowerCase();
  return CAMBODIA_PROVINCES.some((province) => province.toLowerCase() === value);
}