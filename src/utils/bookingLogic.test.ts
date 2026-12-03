import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateStayNights,
  calculateBookingBreakdown,
  validateCardNumberLuhn,
  detectPaymentBrand,
  validateCardExpiry,
  validateBookingInput,
} from './bookingLogic';

test('calculateStayNights calculates valid date ranges and rejects inverted dates', () => {
  assert.equal(calculateStayNights('2026-12-10', '2026-12-14'), 4);
  assert.equal(calculateStayNights('2026-12-10', '2026-12-10'), 0);
  assert.equal(calculateStayNights('2026-12-14', '2026-12-10'), 0);
});

test('calculateBookingBreakdown combines hotel, guide, extras, promo discount, and 4% fee accurately', () => {
  const breakdown = calculateBookingBreakdown({
    nightlyRateUsd: 180,
    nights: 3,
    guests: 2,
    guideDailyRateUsd: 90,
    guideDays: 2,
    includeTransfer: true,
    includeInsurance: true,
    promoCode: 'IPAK10',
  });

  // hotel = 180 * 3 * 1 room = 540
  // guide = 90 * 2 = 180
  // transfer = 45, insurance = 18 * 2 = 36
  // base = 801; discount 10% = 80; afterDiscount = 721; fee 4% = 29; total = 750
  assert.equal(breakdown.hotelSubtotal, 540);
  assert.equal(breakdown.guideSubtotal, 180);
  assert.equal(breakdown.transferFee, 45);
  assert.equal(breakdown.insuranceFee, 36);
  assert.equal(breakdown.discountAmount, 80);
  assert.equal(breakdown.serviceFee, 29);
  assert.equal(breakdown.totalUsd, 750);
});

test('calculateBookingBreakdown scales rooms when guests exceed 2 per room', () => {
  const breakdown = calculateBookingBreakdown({
    nightlyRateUsd: 100,
    nights: 2,
    guests: 3,
    guideDailyRateUsd: 0,
    guideDays: 0,
    includeTransfer: false,
    includeInsurance: false,
  });

  // 3 guests -> 2 rooms -> 100 * 2 * 2 = 400 + 4% (16) = 416
  assert.equal(breakdown.hotelSubtotal, 400);
  assert.equal(breakdown.chainGuardFee, 0);
  assert.equal(breakdown.serviceFee, 16);
  assert.equal(breakdown.totalUsd, 416);
});

test('calculateBookingBreakdown adds 6% Chain Guard Pro fee when enabled', () => {
  const breakdown = calculateBookingBreakdown({
    nightlyRateUsd: 200,
    nights: 2,
    guests: 2,
    guideDailyRateUsd: 100,
    guideDays: 1,
    includeTransfer: false,
    includeInsurance: false,
    includeChainGuard: true,
  });

  // hotel = 400, guide = 100 -> base = 500; chainGuard = 6% (30), serviceFee = 4% (20); total = 550
  assert.equal(breakdown.chainGuardFee, 30);
  assert.equal(breakdown.serviceFee, 20);
  assert.equal(breakdown.totalUsd, 550);
});

test('validateCardNumberLuhn and detectPaymentBrand handle Visa, Uzcard, Humo, and invalid cards', () => {
  assert.equal(validateCardNumberLuhn('4242 4242 4242 4242'), true);
  assert.equal(validateCardNumberLuhn('8600 1234 5678 9012'), true);
  assert.equal(validateCardNumberLuhn('9860 1234 5678 9015'), true);
  assert.equal(validateCardNumberLuhn('4242 4242 4242 4241'), false);
  assert.equal(detectPaymentBrand('8600 1234 5678 9012'), 'Uzcard');
  assert.equal(detectPaymentBrand('9860 1234 5678 9015'), 'Humo');
  assert.equal(detectPaymentBrand('4242 4242 4242 4242'), 'Visa');
});

test('validateCardExpiry checks MM/YY and future expiration', () => {
  const fixedNow = new Date('2026-12-01T00:00:00Z');
  assert.equal(validateCardExpiry('12/26', fixedNow), true);
  assert.equal(validateCardExpiry('11/26', fixedNow), false);
  assert.equal(validateCardExpiry('08/29', fixedNow), true);
  assert.equal(validateCardExpiry('13/28', fixedNow), false);
});

test('validateBookingInput rejects incomplete data and accepts valid joint hotel+guide booking', () => {
  const invalid = validateBookingInput({
    hotelId: null,
    guideAgencyId: null,
    packageId: null,
    checkIn: '2026-12-10',
    checkOut: '2026-12-09',
    guests: 0,
    guestName: 'A',
    guestEmail: 'bad-email',
    guestPhone: '123',
    cardNumber: '1111',
    cardExpiry: '01/20',
    cardCvc: '1',
    cardHolder: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.selection);
  assert.ok(invalid.errors.dates);
  assert.ok(invalid.errors.cardNumber);

  const valid = validateBookingInput({
    hotelId: 'hotel-registan-palace',
    guideAgencyId: 'guide-maroqand-guild',
    packageId: null,
    checkIn: '2026-12-10',
    checkOut: '2026-12-13',
    guests: 2,
    guestName: 'Dilshodbek Karimov',
    guestEmail: 'dilshod@example.uz',
    guestPhone: '+998 90 555 44 33',
    cardNumber: '8600 1234 5678 9012',
    cardExpiry: '12/28',
    cardCvc: '456',
    cardHolder: 'DILSHODBEK KARIMOV',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
