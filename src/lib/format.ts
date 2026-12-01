import type {
  AmenitySlug,
  CitySlug,
  FurnishingOption,
  ListingStatus,
  PropertyType,
  RentPeriod,
} from '@/types/api';

const LAKH = 100_000;

export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(
  /\/$/,
  '',
);

export function resolvePhotoUrl(url: string | null | undefined): string {
  if (!url) {
    return 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';
  }
  if (url.startsWith('/uploads/')) {
    return `${API_BASE_URL}${url}`;
  }
  return url;
}

export function mmkToLakhs(priceMmk: number): number {
  return Number((priceMmk / LAKH).toFixed(2));
}

export function lakhsToMmk(lakhs: number): number {
  return Math.round(lakhs * LAKH);
}

export function formatLakhs(priceMmk: number, rentPeriod?: RentPeriod | null): string {
  const lakhs = priceMmk / LAKH;
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: Number.isInteger(lakhs) ? 0 : 1,
  }).format(lakhs);

  const suffix = rentPeriod === 'month' ? ' / mo' : rentPeriod === 'year' ? ' / yr' : '';
  return `${formatted} Lakhs${suffix}`;
}

export function formatMmk(priceMmk: number): string {
  return `${new Intl.NumberFormat('en-US').format(priceMmk)} MMK`;
}

export function formatSqft(areaSqft: number): string {
  return `${new Intl.NumberFormat('en-US').format(areaSqft)} sqft`;
}

export function formatRelativeDate(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const diffHours = Math.floor(diffMs / 3_600_000);
  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const CITY_LABELS: Record<CitySlug, string> = {
  yangon: 'Yangon',
  mandalay: 'Mandalay',
  bago: 'Bago',
};

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  condo: 'Condo',
  apartment: 'Apartment',
  house: 'House / Villa',
  land: 'Land Plot',
  commercial: 'Commercial',
};

export const FURNISHING_LABELS: Record<FurnishingOption, string> = {
  unfurnished: 'Unfurnished',
  partially_furnished: 'Partially Furnished',
  fully_furnished: 'Fully Furnished',
};

export const STATUS_LABELS: Record<ListingStatus, string> = {
  active: 'Active',
  sold: 'Sold',
  rented: 'Rented',
  archived: 'Archived',
};

export const AMENITY_LABELS: Record<AmenitySlug, string> = {
  lift: 'Lift / Elevator',
  backup_generator: 'Backup Generator',
  security_24_7: '24/7 Security',
  car_parking: 'Car Parking',
  air_conditioning: 'Air Conditioning',
  swimming_pool: 'Swimming Pool',
  gym: 'Fitness Gym',
  solar_inverter: 'Solar / Inverter',
  water_heater: 'Water Heater',
  garden: 'Private Garden',
  balcony: 'Balcony',
  fiber_internet: 'Fiber Internet',
};

export const ALL_PROPERTY_TYPES: PropertyType[] = [
  'condo',
  'apartment',
  'house',
  'land',
  'commercial',
];

export const ALL_AMENITIES: AmenitySlug[] = [
  'lift',
  'backup_generator',
  'security_24_7',
  'car_parking',
  'air_conditioning',
  'swimming_pool',
  'gym',
  'solar_inverter',
  'water_heater',
  'garden',
  'balcony',
  'fiber_internet',
];
