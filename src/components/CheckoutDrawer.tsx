import { CheckCircle2, Lock, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  BookingRecord,
  GuideAgencyItem,
  HotelItem,
  TourPackageItem,
} from '../types/tourism';
import {
  calculateBookingBreakdown,
  calculateStayNights,
  detectPaymentBrand,
  formatUsd,
  formatUzs,
  validateBookingInput,
} from '../utils/bookingLogic';

interface CheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  hotels: HotelItem[];
  guideAgencies: GuideAgencyItem[];
  packages: TourPackageItem[];
  selectedHotelId: string | null;
  selectedGuideId: string | null;
  selectedPackageId: string | null;
  onChangeSelection: (next: {
    hotelId: string | null;
    guideId: string | null;
    packageId: string | null;
  }) => void;
  checkIn: string;
  checkOut: string;
  guests: number;
  onChangeDatesGuests: (next: { checkIn: string; checkOut: string; guests: number }) => void;
  onBookingCompleted: (booking: BookingRecord) => void;
  onGoToBookings: () => void;
}

export function CheckoutDrawer({
  open,
  onClose,
  hotels,
  guideAgencies,
  packages,
  selectedHotelId,
  selectedGuideId,
  selectedPackageId,
  onChangeSelection,
  checkIn,
  checkOut,
  guests,
  onChangeDatesGuests,
  onBookingCompleted,
  onGoToBookings,
}: CheckoutDrawerProps) {
  const [guideDays, setGuideDays] = useState(2);
  const [includeTransfer, setIncludeTransfer] = useState(true);
  const [includeInsurance, setIncludeInsurance] = useState(true);
  const [includeChainGuard, setIncludeChainGuard] = useState(true);
  const [transitCode, setTransitCode] = useState('Afrosiyob #762');
  const [promoCode, setPromoCode] = useState('');

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  const nights = calculateStayNights(checkIn, checkOut);

  useEffect(() => {
    if (nights > 0 && guideDays > nights) {
      setGuideDays(nights);
    }
  }, [nights, guideDays]);

  if (!open) return null;

  const activePkg = selectedPackageId
    ? packages.find((p) => p.id === selectedPackageId) ?? null
    : null;
  const resolvedHotel = activePkg
    ? hotels.find((h) => h.id === activePkg.hotelId) ?? null
    : hotels.find((h) => h.id === selectedHotelId) ?? null;
  const resolvedGuide = activePkg
    ? guideAgencies.find((g) => g.id === activePkg.guideAgencyId) ?? null
    : guideAgencies.find((g) => g.id === selectedGuideId) ?? null;

  const breakdown = calculateBookingBreakdown({
    nightlyRateUsd: resolvedHotel ? resolvedHotel.nightlyRateUsd : 0,
    nights: resolvedHotel ? Math.max(1, nights) : 0,
    guests,
    guideDailyRateUsd: resolvedGuide ? resolvedGuide.dailyRateUsd : 0,
    guideDays: resolvedGuide ? Math.max(1, Math.min(guideDays, Math.max(1, nights))) : 0,
    includeTransfer,
    includeInsurance,
    includeChainGuard,
    promoCode,
    packageOverrideUsd: activePkg ? activePkg.packagePriceUsd : null,
  });

  const detectedBrand = detectPaymentBrand(cardNumber);

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleCardNumberInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
    clearFieldError('cardNumber');
  };

  const handleExpiryInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
    clearFieldError('cardExpiry');
  };

  const handleFillSampleUzcard = () => {
    setCardHolder(guestName.trim().toUpperCase() || 'AZIZBEK KARIMOV');
    setCardNumber('8600 1234 5678 9012');
    setCardExpiry('12/28');
    setCardCvc('482');
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.cardNumber;
      delete next.cardExpiry;
      delete next.cardCvc;
      delete next.cardHolder;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateBookingInput({
      hotelId: resolvedHotel?.id ?? null,
      guideAgencyId: resolvedGuide?.id ?? null,
      packageId: activePkg?.id ?? null,
      checkIn,
      checkOut,
      guests,
      guestName,
      guestEmail,
      guestPhone,
      cardNumber,
      cardExpiry,
      cardCvc,
      cardHolder,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hotelId: activePkg ? null : resolvedHotel?.id ?? null,
          guideAgencyId: activePkg ? null : resolvedGuide?.id ?? null,
          packageId: activePkg?.id ?? null,
          checkIn,
          checkOut,
          guests,
          guideDays: resolvedGuide ? Math.max(1, Math.min(guideDays, Math.max(1, nights))) : 0,
          includeTransfer,
          includeInsurance,
          includeChainGuard,
          transitCode,
          promoCode,
          guestName,
          guestEmail,
          guestPhone,
          specialRequests,
          cardNumber,
          cardExpiry,
          cardCvc,
          cardHolder,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.errors) setFieldErrors(data.errors);
        setSubmitError(data.error || 'Buyurtmani saqlashda xatolik yuz berdi.');
        return;
      }

      setConfirmedBooking(data.booking);
      onBookingCompleted(data.booking);
    } catch {
      setSubmitError('Server bilan bog‘lanishda xatolik yuz berdi. Qayta urinib ko‘ring.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setConfirmedBooking(null);
    setSubmitError(null);
    setFieldErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-drawer-title"
    >
      <div className="w-full max-w-2xl bg-white h-full overflow-y-auto shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 id="checkout-drawer-title" className="font-display text-2xl font-bold text-[#0F172A]">
              {confirmedBooking ? 'Buyurtma tasdiqlandi' : 'Sayohatni rasmiylashtirish va xavfsiz to‘lov'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {confirmedBooking
                ? `Eskrou himoya kodi: ${confirmedBooking.paymentReceiptToken}`
                : 'Mehmonxona va gid agentligi yagona eskrou hisobi orqali kafolatlanadi'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Oynani yopish"
            onClick={handleClose}
            className="p-2 rounded-lg text-slate-500 hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="p-6 space-y-6">
            <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-semibold text-emerald-900">
                  Buyurtma #{confirmedBooking.reference} qabul qilindi
                </h3>
                <p className="text-sm text-emerald-800 mt-1">
                  To‘lov ({confirmedBooking.paymentBrand} {confirmedBooking.maskedCard}) eskrou
                  hisobida muvaffaqiyatli band qilindi.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 divide-y divide-slate-200 text-sm">
              <div className="p-4 flex justify-between gap-4">
                <span className="text-slate-600">Buyurtma raqami</span>
                <span className="font-mono-tabular font-semibold text-[#0F172A]">
                  {confirmedBooking.reference}
                </span>
              </div>
              <div className="p-4 flex justify-between gap-4">
                <span className="text-slate-600">Mehmonxona</span>
                <span className="font-medium text-[#0F172A] text-right">
                  {confirmedBooking.hotelName ?? 'Tanlanmagan'}
                </span>
              </div>
              <div className="p-4 flex justify-between gap-4">
                <span className="text-slate-600">Gid agentligi</span>
                <span className="font-medium text-[#0F172A] text-right">
                  {confirmedBooking.guideAgencyName ?? 'Tanlanmagan'}
                </span>
              </div>
              <div className="p-4 flex justify-between gap-4">
                <span className="text-slate-600">Sanalar va mehmonlar</span>
                <span className="font-medium text-[#0F172A] tabular-nums">
                  {confirmedBooking.checkIn} → {confirmedBooking.checkOut} · {confirmedBooking.guests} kishi
                </span>
              </div>
              <div className="p-4 flex justify-between gap-4">
                <span className="text-slate-600">Poyezd / Reys va jadval</span>
                <span className="font-medium text-[#0F172A] tabular-nums text-right">
                  {confirmedBooking.transitCode} · Check-in {confirmedBooking.scheduledCheckInTime} · Gid {confirmedBooking.scheduledGuideTime}
                </span>
              </div>
              <div className="p-4 flex justify-between gap-4">
                <span className="text-slate-600">Zanjir Himoyasi Pro</span>
                <span className="font-medium text-[#1E40AF] text-right">
                  {confirmedBooking.includeChainGuard
                    ? 'Faol (15 daq zaxira va avtomatik surish)'
                    : 'Standart eskrou'}
                </span>
              </div>
              <div className="p-4 flex justify-between gap-4">
                <span className="text-slate-600">Eskrou tasdiq tokeni</span>
                <span className="font-mono-tabular text-xs font-semibold text-[#1E40AF]">
                  {confirmedBooking.paymentReceiptToken}
                </span>
              </div>
              <div className="p-4 flex justify-between gap-4 bg-slate-50">
                <span className="font-semibold text-[#0F172A]">Jami to‘langan summa</span>
                <div className="text-right">
                  <p className="font-semibold text-[#0F172A] tabular-nums">
                    {formatUsd(confirmedBooking.pricing.totalUsd)}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {formatUzs(confirmedBooking.pricing.totalUsd)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onGoToBookings();
                }}
                className="flex-1 px-5 py-3 text-sm font-semibold text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
              >
                Buyurtmalar ro‘yxatida ko‘rish
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Yopish
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="p-6 space-y-6">
            {/* Step 1: Joint Hotel & Guide Selection */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                1. Mehmonxona va Gid agentligini birlashtirish
              </h3>

              {fieldErrors.selection && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {fieldErrors.selection}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-hotel" className="block text-xs font-medium text-slate-700 mb-1">
                    Mehmonxona
                  </label>
                  <select
                    id="checkout-hotel"
                    value={activePkg ? activePkg.hotelId : selectedHotelId ?? ''}
                    disabled={Boolean(activePkg)}
                    onChange={(e) =>
                      onChangeSelection({
                        hotelId: e.target.value || null,
                        guideId: selectedGuideId,
                        packageId: null,
                      })
                    }
                    className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm disabled:bg-slate-100"
                  >
                    <option value="">Mehmonxona tanlanmagan</option>
                    {hotels.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} ({h.city} · ${h.nightlyRateUsd}/kecha)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="checkout-guide" className="block text-xs font-medium text-slate-700 mb-1">
                    Gid agentligi (ixtiyoriy yoki birgalikda)
                  </label>
                  <select
                    id="checkout-guide"
                    value={activePkg ? activePkg.guideAgencyId : selectedGuideId ?? ''}
                    disabled={Boolean(activePkg)}
                    onChange={(e) =>
                      onChangeSelection({
                        hotelId: selectedHotelId,
                        guideId: e.target.value || null,
                        packageId: null,
                      })
                    }
                    className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm disabled:bg-slate-100"
                  >
                    <option value="">Gid agentligi tanlanmagan</option>
                    {guideAgencies.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.city} · ${g.dailyRateUsd}/kun)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {activePkg && (
                <div className="flex items-center justify-between text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                  <span>
                    Tanlangan paket: <strong>{activePkg.title}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeSelection({
                        hotelId: activePkg.hotelId,
                        guideId: activePkg.guideAgencyId,
                        packageId: null,
                      })
                    }
                    className="text-[#1E40AF] font-medium hover:underline cursor-pointer"
                  >
                    Alohida tahrirlash
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="checkout-checkin" className="block text-xs font-medium text-slate-700 mb-1">
                    Kelish sanasi
                  </label>
                  <input
                    id="checkout-checkin"
                    type="date"
                    value={checkIn}
                    onChange={(e) =>
                      onChangeDatesGuests({ checkIn: e.target.value, checkOut, guests })
                    }
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-checkout" className="block text-xs font-medium text-slate-700 mb-1">
                    Ketish sanasi
                  </label>
                  <input
                    id="checkout-checkout"
                    type="date"
                    value={checkOut}
                    onChange={(e) =>
                      onChangeDatesGuests({ checkIn, checkOut: e.target.value, guests })
                    }
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="checkout-guests" className="block text-xs font-medium text-slate-700 mb-1">
                    Mehmonlar soni
                  </label>
                  <input
                    id="checkout-guests"
                    type="number"
                    min={1}
                    max={16}
                    value={guests}
                    onChange={(e) =>
                      onChangeDatesGuests({
                        checkIn,
                        checkOut,
                        guests: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm tabular-nums"
                  />
                </div>
              </div>
              {fieldErrors.dates && (
                <p className="text-xs text-red-700">{fieldErrors.dates}</p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                {resolvedGuide && !activePkg && (
                  <div>
                    <label htmlFor="checkout-guidedays" className="block text-xs font-medium text-slate-700 mb-1">
                      Gid xizmati kunlari soni (maks. {Math.max(1, nights)} kun)
                    </label>
                    <input
                      id="checkout-guidedays"
                      type="number"
                      min={1}
                      max={Math.max(1, nights)}
                      value={Math.min(guideDays, Math.max(1, nights))}
                      onChange={(e) => setGuideDays(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm tabular-nums"
                    />
                  </div>
                )}

                <div className={resolvedGuide && !activePkg ? '' : 'sm:col-span-2'}>
                  <label htmlFor="checkout-transit" className="block text-xs font-medium text-slate-700 mb-1">
                    Poyezd / Aviareys raqami (avto-sinxronizatsiya)
                  </label>
                  <input
                    id="checkout-transit"
                    type="text"
                    maxLength={40}
                    placeholder="Afrosiyob #762 yoki HY-041"
                    value={transitCode}
                    onChange={(e) => setTransitCode(e.target.value)}
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-mono-tabular"
                  />
                </div>
              </div>

              {/* Extra services & Pro Chain Guard */}
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={includeTransfer}
                      onChange={(e) => setIncludeTransfer(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-[#1E40AF]"
                    />
                    <span className="text-xs">
                      <span className="block font-semibold text-[#0F172A]">
                        VIP Aeroport/Vokzal Transferi (+$45)
                      </span>
                      <span className="text-slate-500">Ismingiz yozilgan kutib olish</span>
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={includeInsurance}
                      onChange={(e) => setIncludeInsurance(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-[#1E40AF]"
                    />
                    <span className="text-xs">
                      <span className="block font-semibold text-[#0F172A]">
                        Sayohat sug‘urtasi (+$18 / kishi)
                      </span>
                      <span className="text-slate-500">Tibbiy va bagaj kafolati</span>
                    </span>
                  </label>
                </div>

                <label className="flex items-start gap-2.5 p-3.5 rounded-lg border border-[#1E40AF]/30 bg-[#F8FAFC] cursor-pointer hover:bg-slate-50">
                  <input
                    id="checkout-chainguard"
                    type="checkbox"
                    checked={includeChainGuard}
                    onChange={(e) => setIncludeChainGuard(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-[#1E40AF]"
                  />
                  <span className="text-xs">
                    <span className="block font-semibold text-[#0F172A]">
                      Zanjir Himoyasi Pro (+6% · 15 daqiqalik Zaxira Birjasi)
                    </span>
                    <span className="text-slate-600">
                      Poyezd/reys kechikishida check-in va gid vaqtini avtomatik suradi; xona yoki
                      gid uzilishida 15 daqiqada teng zaxira biriktiradi ($0 qo‘shimcha to‘lov).
                    </span>
                  </span>
                </label>
              </div>
            </div>

            {/* Step 2: Traveler Information */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                2. Sayohatchi ma’lumotlari
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="guest-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Ism va familiya
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    placeholder="Masalan: Dilshodbek Karimov"
                    value={guestName}
                    onChange={(e) => {
                      setGuestName(e.target.value);
                      clearFieldError('guestName');
                    }}
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                  />
                  {fieldErrors.guestName && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.guestName}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="guest-phone" className="block text-xs font-medium text-slate-700 mb-1">
                    Telefon raqami
                  </label>
                  <input
                    id="guest-phone"
                    type="tel"
                    placeholder="+998 90 123 45 67"
                    value={guestPhone}
                    onChange={(e) => {
                      setGuestPhone(e.target.value);
                      clearFieldError('guestPhone');
                    }}
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm tabular-nums"
                  />
                  {fieldErrors.guestPhone && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.guestPhone}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="guest-email" className="block text-xs font-medium text-slate-700 mb-1">
                    Elektron pochta
                  </label>
                  <input
                    id="guest-email"
                    type="email"
                    placeholder="dilshod@example.uz"
                    value={guestEmail}
                    onChange={(e) => {
                      setGuestEmail(e.target.value);
                      clearFieldError('guestEmail');
                    }}
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                  />
                  {fieldErrors.guestEmail && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.guestEmail}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="promo-code" className="block text-xs font-medium text-slate-700 mb-1">
                    Promo-kod (sinov uchun: IPAK10)
                  </label>
                  <input
                    id="promo-code"
                    type="text"
                    placeholder="IPAK10"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm uppercase"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="special-requests" className="block text-xs font-medium text-slate-700 mb-1">
                  Qo‘shimcha istaklar (ixtiyoriy)
                </label>
                <input
                  id="special-requests"
                  type="text"
                  placeholder="Masalan: Gid ingliz tilida so‘zlashsin, kechki kelish"
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </div>

            {/* Step 3: Secure Escrow Payment */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#1E40AF]" />
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    3. Xavfsiz eskrou to‘lov ({detectedBrand})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleFillSampleUzcard}
                  className="text-xs font-medium text-[#1E40AF] hover:underline cursor-pointer"
                >
                  Namuna Uzcard to‘ldirish
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="card-holder" className="block text-xs font-medium text-slate-700 mb-1">
                    Karta egasining ismi
                  </label>
                  <input
                    id="card-holder"
                    type="text"
                    placeholder="AZIZBEK KARIMOV"
                    value={cardHolder}
                    onChange={(e) => {
                      setCardHolder(e.target.value);
                      clearFieldError('cardHolder');
                    }}
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm uppercase"
                  />
                  {fieldErrors.cardHolder && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.cardHolder}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="card-number" className="block text-xs font-medium text-slate-700 mb-1">
                    Karta raqami (Uzcard / Humo / Visa / MC)
                  </label>
                  <input
                    id="card-number"
                    type="text"
                    inputMode="numeric"
                    placeholder="8600 1234 5678 9012"
                    value={cardNumber}
                    onChange={(e) => handleCardNumberInput(e.target.value)}
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-mono-tabular"
                  />
                  {fieldErrors.cardNumber && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.cardNumber}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="card-expiry" className="block text-xs font-medium text-slate-700 mb-1">
                    Amal qilish muddati (MM/YY)
                  </label>
                  <input
                    id="card-expiry"
                    type="text"
                    inputMode="numeric"
                    placeholder="12/28"
                    value={cardExpiry}
                    onChange={(e) => handleExpiryInput(e.target.value)}
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-mono-tabular"
                  />
                  {fieldErrors.cardExpiry && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.cardExpiry}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="card-cvc" className="block text-xs font-medium text-slate-700 mb-1">
                    Xavfsizlik kodi (CVC/CVV)
                  </label>
                  <input
                    id="card-cvc"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="•••"
                    value={cardCvc}
                    onChange={(e) => {
                      setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4));
                      clearFieldError('cardCvc');
                    }}
                    className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm font-mono-tabular"
                  />
                  {fieldErrors.cardCvc && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.cardCvc}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Pricing Breakdown */}
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2 text-sm">
              {breakdown.hotelSubtotal > 0 && (
                <div className="flex justify-between text-slate-700">
                  <span>Mehmonxona ({breakdown.nights} kecha)</span>
                  <span className="tabular-nums font-medium">{formatUsd(breakdown.hotelSubtotal)}</span>
                </div>
              )}
              {breakdown.guideSubtotal > 0 && (
                <div className="flex justify-between text-slate-700">
                  <span>Gid agentligi ({breakdown.guideDays} kun)</span>
                  <span className="tabular-nums font-medium">{formatUsd(breakdown.guideSubtotal)}</span>
                </div>
              )}
              {breakdown.transferFee > 0 && (
                <div className="flex justify-between text-slate-700">
                  <span>VIP Transfer</span>
                  <span className="tabular-nums font-medium">{formatUsd(breakdown.transferFee)}</span>
                </div>
              )}
              {breakdown.insuranceFee > 0 && (
                <div className="flex justify-between text-slate-700">
                  <span>Sayohat sug‘urtasi ({guests} kishi)</span>
                  <span className="tabular-nums font-medium">{formatUsd(breakdown.insuranceFee)}</span>
                </div>
              )}
              {breakdown.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>IPAK10 chegirma (10%)</span>
                  <span className="tabular-nums">-{formatUsd(breakdown.discountAmount)}</span>
                </div>
              )}
              {breakdown.chainGuardFee > 0 && (
                <div className="flex justify-between text-[#1E40AF] text-xs font-medium">
                  <span>Zanjir Himoyasi Pro (6% · 15 daq zaxira)</span>
                  <span className="tabular-nums">{formatUsd(breakdown.chainGuardFee)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 text-xs">
                <span>Eskrou xavfsizlik va xizmat to‘lovi (4%)</span>
                <span className="tabular-nums">{formatUsd(breakdown.serviceFee)}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                <span className="font-semibold text-[#0F172A]">Jami to‘lov</span>
                <div className="text-right">
                  <span className="text-lg font-bold text-[#0F172A] tabular-nums">
                    {formatUsd(breakdown.totalUsd)}
                  </span>
                  <span className="block text-xs text-slate-500 tabular-nums">
                    {formatUzs(breakdown.totalUsd)}
                  </span>
                </div>
              </div>
            </div>

            {submitError && (
              <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 text-sm font-semibold text-white bg-[#1E40AF] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              {submitting
                ? 'To‘lov tekshirilmoqda...'
                : `Xavfsiz to‘lash · ${formatUsd(breakdown.totalUsd)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
