import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveChainDisruption, shiftTimeString } from './selfHealingEngine';
import type { BookingRecord, GuideAgencyItem, HotelItem } from '../types/tourism';

const MOCK_HOTELS: HotelItem[] = [
  {
    id: 'hotel-1',
    name: 'Registon Saroy Boutique',
    city: 'Samarqand',
    district: 'Registon',
    stars: 5,
    rating: 4.9,
    reviewCount: 200,
    nightlyRateUsd: 195,
    roomType: 'Deluxe',
    maxGuests: 3,
    breakfastIncluded: true,
    freeCancellationHours: 48,
    amenities: [],
    description: 'Primary hotel',
    imageUrl: '/img1.jpg',
    partnerLicense: 'UZ-1',
    verified: true,
    standbyReady: true,
    standbySlaMinutes: 12,
  },
  {
    id: 'hotel-2',
    name: 'Afrosiyob Zaxira Residence',
    city: 'Samarqand',
    district: 'Markaz',
    stars: 5,
    rating: 4.9,
    reviewCount: 110,
    nightlyRateUsd: 225,
    roomType: 'Suite',
    maxGuests: 3,
    breakfastIncluded: true,
    freeCancellationHours: 48,
    amenities: [],
    description: 'Standby hotel',
    imageUrl: '/img2.jpg',
    partnerLicense: 'UZ-2',
    verified: true,
    standbyReady: true,
    standbySlaMinutes: 9,
  },
];

const MOCK_GUIDES: GuideAgencyItem[] = [
  {
    id: 'guide-1',
    name: 'Maroqand Tarixiy Gidlar',
    city: 'Samarqand',
    leadGuide: 'Aziza Rustamova',
    licenseCode: 'GID-1',
    rating: 5.0,
    completedTours: 500,
    dailyRateUsd: 95,
    languages: ['O‘zbek', 'Ingliz'],
    specialties: [],
    vehicleIncluded: true,
    description: 'Primary guide',
    imageUrl: '/img3.jpg',
    verified: true,
    standbyReady: true,
    standbySlaMinutes: 12,
  },
  {
    id: 'guide-2',
    name: 'Ulug‘bek Zaxira Gidlari',
    city: 'Samarqand',
    leadGuide: 'Rustam Qodirov',
    licenseCode: 'GID-2',
    rating: 4.9,
    completedTours: 310,
    dailyRateUsd: 115,
    languages: ['O‘zbek', 'Ingliz', 'Rus'],
    specialties: [],
    vehicleIncluded: true,
    description: 'Standby guide',
    imageUrl: '/img4.jpg',
    partnerLicense: undefined as never,
    verified: true,
    standbyReady: true,
    standbySlaMinutes: 8,
  } as GuideAgencyItem,
];

function createBaseBooking(): BookingRecord {
  return {
    reference: 'MRQ-112233',
    createdAt: '2026-12-01T10:00:00.000Z',
    city: 'Samarqand',
    checkIn: '2026-12-18',
    checkOut: '2026-12-21',
    guests: 2,
    transitCode: 'Afrosiyob #762',
    scheduledCheckInTime: '14:00',
    scheduledGuideTime: '16:00',
    delayHours: 0,
    hotelId: 'hotel-1',
    hotelName: 'Registon Saroy Boutique',
    guideAgencyId: 'guide-1',
    guideAgencyName: 'Maroqand Tarixiy Gidlar',
    packageId: null,
    packageTitle: null,
    includeTransfer: true,
    includeInsurance: true,
    includeChainGuard: true,
    promoCode: null,
    guestName: 'Alisher Navoiy',
    guestEmail: 'alisher@example.uz',
    guestPhone: '+998 90 111 22 33',
    specialRequests: '',
    paymentBrand: 'Uzcard',
    maskedCard: '•••• 9012',
    paymentReceiptToken: 'ESCRW-TEST123',
    pricing: {
      nights: 3,
      guideDays: 2,
      hotelSubtotal: 585,
      guideSubtotal: 190,
      transferFee: 45,
      insuranceFee: 36,
      chainGuardFee: 51,
      serviceFee: 34,
      discountAmount: 0,
      totalUsd: 941,
      escrowProtectedUsd: 941,
    },
    hotelConfirmed: true,
    guideConfirmed: true,
    autoHealed: false,
    chainEvents: [],
    status: 'Tasdiqlangan',
  };
}

test('shiftTimeString wraps midnight and formats HH:MM cleanly', () => {
  assert.equal(shiftTimeString('14:00', 3), '17:00');
  assert.equal(shiftTimeString('22:30', 4), '02:30');
});

test('resolveChainDisruption shifts hotel and guide schedule on transit delay', () => {
  const { updatedBooking, event } = resolveChainDisruption({
    booking: createBaseBooking(),
    type: 'transit_delay',
    delayHours: 3,
    hotels: MOCK_HOTELS,
    guideAgencies: MOCK_GUIDES,
  });

  assert.equal(updatedBooking.delayHours, 3);
  assert.equal(updatedBooking.scheduledCheckInTime, '17:00');
  assert.equal(updatedBooking.scheduledGuideTime, '19:00');
  assert.equal(updatedBooking.autoHealed, true);
  assert.equal(updatedBooking.status, 'Avtomatik tiklangan');
  assert.equal(event.slaMinutes, 2);
});

test('resolveChainDisruption swaps unavailable guide with same-city standby guide at $0 extra to traveler', () => {
  const { updatedBooking, event } = resolveChainDisruption({
    booking: createBaseBooking(),
    type: 'guide_unavailable',
    hotels: MOCK_HOTELS,
    guideAgencies: MOCK_GUIDES,
  });

  assert.equal(updatedBooking.guideAgencyId, 'guide-2');
  assert.equal(updatedBooking.guideAgencyName, 'Ulug‘bek Zaxira Gidlari');
  assert.equal(updatedBooking.guideConfirmed, true);
  assert.equal(updatedBooking.pricing.totalUsd, 941); // Traveler pays $0 extra
  assert.equal(event.coveredByEscrowUsd, 40); // ($115 - $95) * 2 days covered by reserve
  assert.equal(event.slaMinutes, 8);
});

test('resolveChainDisruption reallocates overbooked hotel to same-city standby hotel', () => {
  const { updatedBooking, event } = resolveChainDisruption({
    booking: createBaseBooking(),
    type: 'hotel_overbooked',
    hotels: MOCK_HOTELS,
    guideAgencies: MOCK_GUIDES,
  });

  assert.equal(updatedBooking.hotelId, 'hotel-2');
  assert.equal(updatedBooking.hotelName, 'Afrosiyob Zaxira Residence');
  assert.equal(updatedBooking.hotelConfirmed, true);
  assert.equal(event.coveredByEscrowUsd, 90); // ($225 - $195) * 3 nights
  assert.equal(event.slaMinutes, 9);
});
