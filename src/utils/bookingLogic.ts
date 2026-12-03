import type { PaymentBrand, PricingBreakdown } from '../types/tourism.ts';

export const VIP_TRANSFER_USD = 45;
export const TRAVEL_INSURANCE_PER_GUEST_USD = 18;
export const CHAIN_GUARD_FEE_RATE = 0.06;
export const PLATFORM_SERVICE_FEE_RATE = 0.04;
export const VALID_PROMO_CODE = 'IPAK10';
export const PROMO_DISCOUNT_RATE = 0.1;
export const UZS_EXCHANGE_RATE = 12850;

export function calculateStayNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00Z`);
  const end = new Date(`${checkOut}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 0;
  }
  const diffMs = end.getTime() - start.getTime();
  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return nights > 0 ? nights : 0;
}

export interface PricingInput {
  nightlyRateUsd: number;
  nights: number;
  guests: number;
  guideDailyRateUsd: number;
  guideDays: number;
  includeTransfer: boolean;
  includeInsurance: boolean;
  includeChainGuard?: boolean;
  promoCode?: string | null;
  packageOverrideUsd?: number | null;
}

export function calculateBookingBreakdown(input: PricingInput): PricingBreakdown {
  const safeNights = Math.max(0, Math.floor(input.nights));
  const safeGuests = Math.max(1, Math.floor(input.guests));
  const safeGuideDays = Math.max(0, Math.floor(input.guideDays));

  let hotelSubtotal = 0;
  let guideSubtotal = 0;

  if (typeof input.packageOverrideUsd === 'number' && input.packageOverrideUsd > 0) {
    const roomsNeeded = Math.ceil(safeGuests / 2);
    hotelSubtotal = Math.round(input.packageOverrideUsd * 0.72 * roomsNeeded);
    guideSubtotal = Math.round(input.packageOverrideUsd * 0.28);
  } else {
    const roomsNeeded = safeNights > 0 ? Math.ceil(safeGuests / 2) : 0;
    hotelSubtotal = Math.round(Math.max(0, input.nightlyRateUsd) * safeNights * roomsNeeded);
    guideSubtotal = Math.round(Math.max(0, input.guideDailyRateUsd) * safeGuideDays);
  }

  const transferFee = input.includeTransfer ? VIP_TRANSFER_USD : 0;
  const insuranceFee = input.includeInsurance ? TRAVEL_INSURANCE_PER_GUEST_USD * safeGuests : 0;
  const baseSubtotal = hotelSubtotal + guideSubtotal + transferFee + insuranceFee;

  const normalizedPromo = (input.promoCode ?? '').trim().toUpperCase();
  const discountAmount =
    normalizedPromo === VALID_PROMO_CODE ? Math.round(baseSubtotal * PROMO_DISCOUNT_RATE) : 0;

  const afterDiscount = Math.max(0, baseSubtotal - discountAmount);
  const chainGuardFee = input.includeChainGuard ? Math.round(afterDiscount * CHAIN_GUARD_FEE_RATE) : 0;
  const serviceFee = Math.round(afterDiscount * PLATFORM_SERVICE_FEE_RATE);
  const totalUsd = afterDiscount + chainGuardFee + serviceFee;

  return {
    nights: safeNights,
    guideDays: safeGuideDays,
    hotelSubtotal,
    guideSubtotal,
    transferFee,
    insuranceFee,
    chainGuardFee,
    serviceFee,
    discountAmount,
    totalUsd,
    escrowProtectedUsd: totalUsd,
  };
}

export function sanitizeCardDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function detectPaymentBrand(rawCardNumber: string): PaymentBrand {
  const digits = sanitizeCardDigits(rawCardNumber);
  if (digits.startsWith('8600') || digits.startsWith('5614')) return 'Uzcard';
  if (digits.startsWith('9860')) return 'Humo';
  if (digits.startsWith('4')) return 'Visa';
  if (/^(5[1-5]|222[1-9]|2[3-6]|27[01]|2720)/.test(digits)) return 'Mastercard';
  return 'Karta';
}

export function validateCardNumberLuhn(rawCardNumber: string): boolean {
  const digits = sanitizeCardDigits(rawCardNumber);
  if (digits.length < 16 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function validateCardExpiry(expiry: string, referenceDate: Date = new Date()): boolean {
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expiry.trim());
  if (!match) return false;

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const currentYear = referenceDate.getUTCFullYear();
  const currentMonth = referenceDate.getUTCMonth() + 1;

  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;
  return true;
}

export function validateCardCvc(cvc: string): boolean {
  return /^\d{3,4}$/.test(cvc.trim());
}

export interface BookingValidationInput {
  hotelId: string | null;
  guideAgencyId: string | null;
  packageId: string | null;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
  cardHolder: string;
}

export function validateBookingInput(input: BookingValidationInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!input.hotelId && !input.guideAgencyId && !input.packageId) {
    errors.selection = 'Kamida bitta mehmonxona, gid agentligi yoki tur paketini tanlang.';
  }

  const nights = calculateStayNights(input.checkIn, input.checkOut);
  if (nights < 1 || nights > 30) {
    errors.dates = 'Chiqish sanasi kelish sanasidan kamida 1 kun keyin (maks. 30 kun) bo‘lishi kerak.';
  }

  if (!Number.isFinite(input.guests) || input.guests < 1 || input.guests > 16) {
    errors.guests = 'Mehmonlar soni 1 dan 16 gacha bo‘lishi lozim.';
  }

  if (input.guestName.trim().length < 3) {
    errors.guestName = 'Ism va familiyangizni to‘liq kiriting.';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.guestEmail.trim())) {
    errors.guestEmail = 'To‘g‘ri elektron pochta manzilini kiriting.';
  }

  const phoneDigits = input.guestPhone.replace(/\D/g, '');
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    errors.guestPhone = 'Telefon raqamini to‘liq kiriting (masalan: +998 90 123 45 67).';
  }

  if (input.cardHolder.trim().length < 3) {
    errors.cardHolder = 'Karta egasining ismini kiriting.';
  }

  if (!validateCardNumberLuhn(input.cardNumber)) {
    errors.cardNumber = 'Karta raqami noto‘g‘ri (16 xonali Uzcard/Humo/Visa/Mastercard).';
  }

  if (!validateCardExpiry(input.cardExpiry)) {
    errors.cardExpiry = 'Amal qilish muddati MM/YY formatida va faol bo‘lishi kerak.';
  }

  if (!validateCardCvc(input.cardCvc)) {
    errors.cardCvc = 'Xavfsizlik kodi (CVC/CVV) 3 yoki 4 ta raqamdan iborat bo‘lishi kerak.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}

export function formatUzs(usdAmount: number): string {
  const uzs = Math.round(usdAmount * UZS_EXCHANGE_RATE);
  return `${uzs.toLocaleString('uz-UZ')} so‘m`;
}
