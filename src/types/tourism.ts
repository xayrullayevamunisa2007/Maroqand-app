export type CityName = 'Samarqand' | 'Buxoro' | 'Xiva' | 'Toshkent' | 'Chimyon';

export type CatalogCategory = 'all' | 'hotel' | 'guide' | 'package';

export interface HotelItem {
  id: string;
  name: string;
  city: CityName;
  district: string;
  stars: number;
  rating: number;
  reviewCount: number;
  nightlyRateUsd: number;
  roomType: string;
  maxGuests: number;
  breakfastIncluded: boolean;
  freeCancellationHours: number;
  amenities: string[];
  description: string;
  imageUrl: string;
  partnerLicense: string;
  verified: boolean;
  standbyReady?: boolean;
  standbySlaMinutes?: number;
}

export interface GuideAgencyItem {
  id: string;
  name: string;
  city: CityName;
  leadGuide: string;
  licenseCode: string;
  rating: number;
  completedTours: number;
  dailyRateUsd: number;
  languages: string[];
  specialties: string[];
  vehicleIncluded: boolean;
  description: string;
  imageUrl: string;
  verified: boolean;
  standbyReady?: boolean;
  standbySlaMinutes?: number;
}

export interface TourPackageItem {
  id: string;
  title: string;
  city: CityName;
  durationDays: number;
  hotelId: string;
  guideAgencyId: string;
  packagePriceUsd: number;
  highlights: string[];
  includes: string[];
  description: string;
  imageUrl: string;
}

export interface PricingBreakdown {
  nights: number;
  guideDays: number;
  hotelSubtotal: number;
  guideSubtotal: number;
  transferFee: number;
  insuranceFee: number;
  chainGuardFee: number;
  serviceFee: number;
  discountAmount: number;
  totalUsd: number;
  escrowProtectedUsd: number;
}

export type PaymentBrand = 'Uzcard' | 'Humo' | 'Visa' | 'Mastercard' | 'Karta';

export type BookingStatus =
  | 'Eskrou himoyasida'
  | 'Tasdiqlangan'
  | 'Avtomatik tiklangan'
  | 'Bekor qilingan';

export type DisruptionType = 'transit_delay' | 'guide_unavailable' | 'hotel_overbooked';

export interface ChainEventRecord {
  id: string;
  timestamp: string;
  type: DisruptionType | 'chain_created';
  title: string;
  detail: string;
  slaMinutes: number;
  coveredByEscrowUsd: number;
}

export interface BookingRecord {
  reference: string;
  createdAt: string;
  city: CityName;
  checkIn: string;
  checkOut: string;
  guests: number;
  transitCode: string;
  scheduledCheckInTime: string;
  scheduledGuideTime: string;
  delayHours: number;
  hotelId: string | null;
  hotelName: string | null;
  guideAgencyId: string | null;
  guideAgencyName: string | null;
  packageId: string | null;
  packageTitle: string | null;
  includeTransfer: boolean;
  includeInsurance: boolean;
  includeChainGuard: boolean;
  promoCode: string | null;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests: string;
  paymentBrand: PaymentBrand;
  maskedCard: string;
  paymentReceiptToken: string;
  pricing: PricingBreakdown;
  hotelConfirmed: boolean;
  guideConfirmed: boolean;
  autoHealed: boolean;
  chainEvents: ChainEventRecord[];
  status: BookingStatus;
}

export interface CatalogResponse {
  hotels: HotelItem[];
  guideAgencies: GuideAgencyItem[];
  packages: TourPackageItem[];
  summary: {
    totalHotels: number;
    totalAgencies: number;
    totalPackages: number;
    standbyHotels: number;
    standbyAgencies: number;
    escrowCoveragePercent: number;
  };
}
