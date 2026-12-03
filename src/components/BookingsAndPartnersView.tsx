import {
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import type {
  BookingRecord,
  CityName,
  DisruptionType,
  GuideAgencyItem,
  HotelItem,
} from '../types/tourism';
import { formatUsd, formatUzs } from '../utils/bookingLogic';

interface BookingsAndPartnersViewProps {
  activeTab: 'bookings' | 'standby' | 'partners';
  onTabChange: (tab: 'bookings' | 'standby' | 'partners') => void;
  bookings: BookingRecord[];
  hotels: HotelItem[];
  guideAgencies: GuideAgencyItem[];
  onRefreshData: () => Promise<void>;
}

const CITIES: CityName[] = ['Samarqand', 'Buxoro', 'Xiva', 'Toshkent', 'Chimyon'];

export function BookingsAndPartnersView({
  activeTab,
  onTabChange,
  bookings,
  hotels,
  guideAgencies,
  onRefreshData,
}: BookingsAndPartnersViewProps) {
  const [searchRef, setSearchRef] = useState('');
  const [standbyCity, setStandbyCity] = useState<CityName | 'Barchasi'>('Barchasi');
  const [actionBusyRef, setActionBusyRef] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Partner application state
  const [partnerType, setPartnerType] = useState<'hotel' | 'guide'>('hotel');
  const [partnerName, setPartnerName] = useState('');
  const [partnerCity, setPartnerCity] = useState<CityName>('Samarqand');
  const [rateUsd, setRateUsd] = useState('145');
  const [licenseCode, setLicenseCode] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [description, setDescription] = useState('');
  const [standbyReady, setStandbyReady] = useState(true);
  const [partnerErrors, setPartnerErrors] = useState<Record<string, string>>({});
  const [partnerSubmitting, setPartnerSubmitting] = useState(false);
  const [partnerSuccess, setPartnerSuccess] = useState<string | null>(null);

  const filteredBookings = searchRef.trim()
    ? bookings.filter((b) =>
        b.reference.toUpperCase().includes(searchRef.trim().toUpperCase())
      )
    : bookings;

  const standbyHotels =
    standbyCity === 'Barchasi' ? hotels : hotels.filter((h) => h.city === standbyCity);
  const standbyGuides =
    standbyCity === 'Barchasi'
      ? guideAgencies
      : guideAgencies.filter((g) => g.city === standbyCity);

  const handleConfirmPartner = async (reference: string, role: 'hotel' | 'guide') => {
    setActionBusyRef(`${reference}-${role}`);
    setActionFeedback(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(reference)}/confirm-partner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        await onRefreshData();
        setActionFeedback({
          type: 'success',
          message: `${reference} buyurtmasi bo‘yicha ${role === 'hotel' ? 'mehmonxona' : 'gid agentligi'} tasdig‘i qayd etildi.`,
        });
      }
    } finally {
      setActionBusyRef(null);
    }
  };

  const handleSimulateDisruption = async (
    reference: string,
    type: DisruptionType,
    delayHours: number = 3
  ) => {
    setActionBusyRef(`${reference}-disrupt-${type}`);
    setActionFeedback(null);
    try {
      const res = await fetch(
        `/api/bookings/${encodeURIComponent(reference)}/simulate-disruption`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type, delayHours }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setActionFeedback({
          type: 'error',
          message: data.error || 'Zanjirni avtomatik tiklashda xatolik yuz berdi.',
        });
        return;
      }
      await onRefreshData();
      setActionFeedback({
        type: 'success',
        message: `${reference}: ${data.event?.title ?? 'Zanjir muvaffaqiyatli tiklandi.'} (${data.event?.detail ?? ''})`,
      });
    } catch {
      setActionFeedback({
        type: 'error',
        message: 'Server bilan bog‘lanib bo‘lmadi.',
      });
    } finally {
      setActionBusyRef(null);
    }
  };

  const handleToggleStandby = async (type: 'hotel' | 'guide', id: string) => {
    setActionBusyRef(`standby-${type}-${id}`);
    setActionFeedback(null);
    try {
      const res = await fetch(
        `/api/partners/${encodeURIComponent(type)}/${encodeURIComponent(id)}/toggle-standby`,
        { method: 'POST' }
      );
      if (res.ok) {
        const data = await res.json();
        await onRefreshData();
        setActionFeedback({
          type: 'success',
          message: `${data.item?.name ?? 'Hamkor'} zaxira holati yangilandi: ${
            data.item?.standbyReady !== false ? 'Zaxirada tayyor' : 'Vaqtincha band'
          }.`,
        });
      }
    } finally {
      setActionBusyRef(null);
    }
  };

  const handleCancelBooking = async (reference: string) => {
    setActionBusyRef(`${reference}-cancel`);
    setActionFeedback(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(reference)}/cancel`, {
        method: 'POST',
      });
      if (res.ok) {
        await onRefreshData();
        setActionFeedback({
          type: 'success',
          message: `${reference} buyurtmasi bekor qilindi va eskrou mablag‘i mijoz kartasiga qaytarildi.`,
        });
      }
    } finally {
      setActionBusyRef(null);
    }
  };

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPartnerSuccess(null);

    const clientErrors: Record<string, string> = {};
    if (partnerName.trim().length < 3) {
      clientErrors.name = 'Tashkilot nomi kamida 3 ta harfdan iborat bo‘lishi kerak.';
    }
    const numericRate = Number(rateUsd);
    if (!Number.isFinite(numericRate) || numericRate < 20 || numericRate > 2500) {
      clientErrors.rateUsd = 'Kunlik narx $20 dan $2500 gacha bo‘lishi kerak.';
    }
    if (licenseCode.trim().length < 4) {
      clientErrors.licenseCode = 'Litsenziya raqamini kiriting.';
    }
    if (contactPerson.trim().length < 3) {
      clientErrors.contactPerson = 'Mas’ul shaxs ismini kiriting.';
    }
    if (description.trim().length < 10) {
      clientErrors.description = 'Xizmat tavsifi kamida 10 ta belgidan iborat bo‘lsin.';
    }

    if (Object.keys(clientErrors).length > 0) {
      setPartnerErrors(clientErrors);
      return;
    }

    setPartnerErrors({});
    setPartnerSubmitting(true);

    try {
      const res = await fetch('/api/partners/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partnerType,
          name: partnerName.trim(),
          city: partnerCity,
          rateUsd: numericRate,
          licenseCode: licenseCode.trim(),
          contactPerson: contactPerson.trim(),
          description: description.trim(),
          standbyReady,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.errors) setPartnerErrors(data.errors);
        return;
      }
      setPartnerSuccess(
        `${partnerName.trim()} hamkor sifatida katalog${standbyReady ? ' va 15 daqiqalik zaxira birjasi' : ''}ga qo‘shildi.`
      );
      setPartnerName('');
      setLicenseCode('');
      setContactPerson('');
      setDescription('');
      await onRefreshData();
    } finally {
      setPartnerSubmitting(false);
    }
  };

  return (
    <section
      id="bookings-partners-section"
      className="py-12 sm:py-16 bg-white border-t border-slate-200"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
              Sayohat Zanjiri nazorati va 15 daqiqalik Zaxira Birjasi
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-[68ch]">
              Buyurtmalardagi reys kechikishi, gid yoki mehmonxona uzilishini jonli sinab ko‘ring,
              zaxira hamkorlar navbatchiligini boshqaring yoki yangi agentlik ulang.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Buyurtmalar, zaxira birjasi va hamkorlar bo‘limi"
            className="inline-flex max-w-full overflow-x-auto items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'bookings'}
              onClick={() => onTabChange('bookings')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'bookings'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Buyurtmalar ({bookings.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'standby'}
              onClick={() => onTabChange('standby')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'standby'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Zaxira Birjasi (15 daq)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'partners'}
              onClick={() => onTabChange('partners')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'partners'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Hamkor agentlik qo‘shish
            </button>
          </div>
        </div>

        {actionFeedback && (
          <p
            className={`mb-5 text-xs font-medium px-4 py-3 rounded-lg border ${
              actionFeedback.type === 'error'
                ? 'text-red-800 bg-red-50 border-red-200'
                : 'text-emerald-900 bg-emerald-50 border-emerald-200'
            }`}
          >
            {actionFeedback.message}
          </p>
        )}

        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative max-w-sm w-full">
                <label htmlFor="booking-search-ref" className="sr-only">
                  Buyurtma raqami bo‘yicha qidirish
                </label>
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="booking-search-ref"
                  type="text"
                  placeholder="Buyurtma kodi (masalan: MRQ-842910)"
                  value={searchRef}
                  onChange={(e) => setSearchRef(e.target.value)}
                  className="w-full h-10 pl-10 pr-3 border border-slate-300 rounded-lg text-sm font-mono-tabular"
                />
              </div>
              <p className="text-xs text-slate-500">
                Har bir faol Pro buyurtmada uzilish simulyatsiyasini ishga tushirish mumkin
              </p>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="p-8 rounded-xl border border-slate-200 bg-[#F8FAFC] text-center">
                <p className="text-sm font-semibold text-[#0F172A]">
                  Mos keluvchi buyurtma topilmadi
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Qidiruv kodini tekshiring yoki yuqoridan yangi sayohat bron qiling.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {filteredBookings.map((booking) => (
                  <article
                    key={booking.reference}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                          <span className="font-mono-tabular font-semibold text-[#0F172A]">
                            {booking.reference}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{booking.city}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {booking.checkIn} → {booking.checkOut} ({booking.guests} kishi)
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular text-[#1E40AF]">
                            {booking.paymentReceiptToken}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-[#0F172A] mt-1.5">
                          {booking.guestName} · {booking.paymentBrand} {booking.maskedCard}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 tabular-nums">
                          Reys: <strong className="text-[#0F172A]">{booking.transitCode}</strong>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          Check-in: <strong className="text-[#0F172A]">{booking.scheduledCheckInTime}</strong>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          Gid uchrashuvi: <strong className="text-[#0F172A]">{booking.scheduledGuideTime}</strong>
                          {booking.delayHours > 0 && (
                            <span className="ml-2 font-medium text-[#1E40AF]">
                              (+{booking.delayHours} soat surilgan)
                            </span>
                          )}
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>
                            {booking.includeChainGuard ? 'Zanjir Himoyasi Pro faol' : 'Standart eskrou'}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-base font-bold text-[#0F172A] tabular-nums">
                            {formatUsd(booking.pricing.totalUsd)}
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {formatUzs(booking.pricing.totalUsd)}
                          </p>
                        </div>
                        <div className="text-xs font-semibold px-3 py-1.5 rounded-md border bg-white text-[#0F172A] border-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap">
                          <ShieldCheck
                            className={`w-3.5 h-3.5 ${
                              booking.status === 'Tasdiqlangan'
                                ? 'text-emerald-700'
                                : booking.status === 'Avtomatik tiklangan'
                                  ? 'text-[#1E40AF]'
                                  : booking.status === 'Bekor qilingan'
                                    ? 'text-red-700'
                                    : 'text-[#1E40AF]'
                            }`}
                          />
                          <span>{booking.status}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-center">
                      <div className="text-xs space-y-1">
                        <p className="text-slate-500 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-600" />
                          <span>Mehmonxona:</span>
                          <strong className="text-[#0F172A]">
                            {booking.hotelName ?? 'Tanlanmagan'}
                          </strong>
                        </p>
                        {booking.hotelId && (
                          <p
                            className={
                              booking.hotelConfirmed ? 'text-emerald-700 font-medium' : 'text-amber-700'
                            }
                          >
                            {booking.hotelConfirmed
                              ? 'Mehmonxona xonani tasdiqlagan'
                              : 'Mehmonxona tasdig‘i kutilmoqda'}
                          </p>
                        )}
                      </div>

                      <div className="text-xs space-y-1">
                        <p className="text-slate-500 flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5 text-slate-600" />
                          <span>Gid agentligi:</span>
                          <strong className="text-[#0F172A]">
                            {booking.guideAgencyName ?? 'Tanlanmagan'}
                          </strong>
                        </p>
                        {booking.guideAgencyId && (
                          <p
                            className={
                              booking.guideConfirmed ? 'text-emerald-700 font-medium' : 'text-amber-700'
                            }
                          >
                            {booking.guideConfirmed
                              ? 'Gid agentligi tasdiqlagan'
                              : 'Gid agentligi tasdig‘i kutilmoqda'}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-start lg:justify-end gap-2">
                        {booking.status !== 'Bekor qilingan' &&
                          booking.hotelId &&
                          !booking.hotelConfirmed && (
                            <button
                              type="button"
                              disabled={actionBusyRef === `${booking.reference}-hotel`}
                              onClick={() => handleConfirmPartner(booking.reference, 'hotel')}
                              className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                            >
                              Mehmonxona tasdiqlash
                            </button>
                          )}
                        {booking.status !== 'Bekor qilingan' &&
                          booking.guideAgencyId &&
                          !booking.guideConfirmed && (
                            <button
                              type="button"
                              disabled={actionBusyRef === `${booking.reference}-guide`}
                              onClick={() => handleConfirmPartner(booking.reference, 'guide')}
                              className="px-3 py-1.5 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                            >
                              Gid agentligi tasdiqlash
                            </button>
                          )}
                        {booking.status !== 'Bekor qilingan' && (
                          <button
                            type="button"
                            disabled={actionBusyRef === `${booking.reference}-cancel`}
                            onClick={() => handleCancelBooking(booking.reference)}
                            className="px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Bekor qilish
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Self-Healing Chain Simulator Controls */}
                    {booking.status !== 'Bekor qilingan' && booking.includeChainGuard && (
                      <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="text-xs text-slate-600 flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-[#1E40AF] shrink-0" />
                          <span>
                            O‘z-o‘zini tiklovchi zanjir simulyatori (jonli qayta bog‘lash):
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={actionBusyRef === `${booking.reference}-disrupt-transit_delay`}
                            onClick={() =>
                              handleSimulateDisruption(booking.reference, 'transit_delay', 3)
                            }
                            className="px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-slate-300 hover:border-[#1E40AF] rounded-md transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Clock className="w-3.5 h-3.5 text-[#1E40AF]" />
                            Reys +3 soat kechikdi
                          </button>
                          {booking.guideAgencyId && (
                            <button
                              type="button"
                              disabled={
                                actionBusyRef === `${booking.reference}-disrupt-guide_unavailable`
                              }
                              onClick={() =>
                                handleSimulateDisruption(booking.reference, 'guide_unavailable')
                              }
                              className="px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-slate-300 hover:border-[#1E40AF] rounded-md transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <RefreshCw className="w-3.5 h-3.5 text-[#1E40AF]" />
                              Gid kelolmadi (15 daq zaxira)
                            </button>
                          )}
                          {booking.hotelId && (
                            <button
                              type="button"
                              disabled={
                                actionBusyRef === `${booking.reference}-disrupt-hotel_overbooked`
                              }
                              onClick={() =>
                                handleSimulateDisruption(booking.reference, 'hotel_overbooked')
                              }
                              className="px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-slate-300 hover:border-[#1E40AF] rounded-md transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <Building2 className="w-3.5 h-3.5 text-[#1E40AF]" />
                              Xona overbooking (Zaxira)
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Auditable Chain Events Log */}
                    {booking.chainEvents && booking.chainEvents.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-200">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
                          Zanjir hodisalari jurnali ({booking.chainEvents.length})
                        </p>
                        <div className="divide-y divide-slate-200">
                          {booking.chainEvents.map((evt) => (
                            <div
                              key={evt.id}
                              className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                            >
                              <div>
                                <p className="font-medium text-[#0F172A]">{evt.title}</p>
                                <p className="text-slate-600 mt-0.5">{evt.detail}</p>
                              </div>
                              <div className="text-left sm:text-right text-slate-500 tabular-nums shrink-0">
                                {evt.type !== 'chain_created' ? (
                                  <>
                                    <span className="font-medium text-emerald-700">
                                      SLA: {evt.slaMinutes} daq · Sayyoh uchun $0
                                    </span>
                                    {evt.coveredByEscrowUsd > 0 && (
                                      <span className="block text-[11px] text-slate-500">
                                        Eskrou zaxirasi: {formatUsd(evt.coveredByEscrowUsd)} qopladi
                                      </span>
                                    )}
                                  </>
                                ) : (
                                  <span className="font-mono-tabular text-[11px]">{evt.id}</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'standby' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">
                  15-Daqiqalik Zaxira Birjasi · Navbatchi hamkorlar puli
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Asosiy mehmonxona yoki gid uzilishida tizim shu ro‘yxatdagi eng yuqori reytingli
                  faol hamkorni avtomatik biriktiradi.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="standby-city-filter" className="text-xs font-medium text-slate-600">
                  Shahar:
                </label>
                <select
                  id="standby-city-filter"
                  value={standbyCity}
                  onChange={(e) => setStandbyCity(e.target.value as CityName | 'Barchasi')}
                  className="h-9 px-3 bg-white border border-slate-300 rounded-md text-xs font-medium text-[#0F172A]"
                >
                  <option value="Barchasi">Barcha shaharlar</option>
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Standby Hotels Pool */}
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <h4 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#1E40AF]" />
                    Zaxira mehmonxonalar ({standbyHotels.filter((h) => h.standbyReady !== false).length}/
                    {standbyHotels.length})
                  </h4>
                  <span className="text-xs text-slate-500 tabular-nums">SLA: 10–14 daq</span>
                </div>
                <div className="divide-y divide-slate-200">
                  {standbyHotels.map((hotel) => {
                    const isReady = hotel.standbyReady !== false;
                    return (
                      <div
                        key={hotel.id}
                        className="py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#0F172A]">{hotel.name}</p>
                          <p className="text-slate-600 mt-0.5 tabular-nums">
                            {hotel.city} · Reyting {hotel.rating.toFixed(1)} · ${hotel.nightlyRateUsd}/kecha ·
                            SLA {hotel.standbySlaMinutes ?? 12} daq
                          </p>
                          <p
                            className={`mt-0.5 font-medium ${
                              isReady ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {isReady ? 'Zaxirada tayyor' : 'Vaqtincha band'}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={actionBusyRef === `standby-hotel-${hotel.id}`}
                          onClick={() => handleToggleStandby('hotel', hotel.id)}
                          className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 hover:border-[#1E40AF] text-[#0F172A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isReady ? 'Band qilish' : 'Zaxiraga qaytarish'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Standby Guide Agencies Pool */}
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <h4 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#1E40AF]" />
                    Zaxira gid agentliklari (
                    {standbyGuides.filter((g) => g.standbyReady !== false).length}/
                    {standbyGuides.length})
                  </h4>
                  <span className="text-xs text-slate-500 tabular-nums">SLA: 7–11 daq</span>
                </div>
                <div className="divide-y divide-slate-200">
                  {standbyGuides.map((guide) => {
                    const isReady = guide.standbyReady !== false;
                    return (
                      <div
                        key={guide.id}
                        className="py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#0F172A]">{guide.name}</p>
                          <p className="text-slate-600 mt-0.5 tabular-nums">
                            {guide.city} · Reyting {guide.rating.toFixed(1)} · ${guide.dailyRateUsd}/kun ·
                            SLA {guide.standbySlaMinutes ?? 10} daq
                          </p>
                          <p
                            className={`mt-0.5 font-medium ${
                              isReady ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {isReady ? 'Zaxirada tayyor' : 'Vaqtincha band'}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={actionBusyRef === `standby-guide-${guide.id}`}
                          onClick={() => handleToggleStandby('guide', guide.id)}
                          className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 hover:border-[#1E40AF] text-[#0F172A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isReady ? 'Band qilish' : 'Zaxiraga qaytarish'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'partners' && (
          <form
            onSubmit={handlePartnerSubmit}
            noValidate
            className="max-w-3xl rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-5"
          >
            <div>
              <h3 className="text-base font-semibold text-[#0F172A]">
                Mehmonxona yoki Gid agentligini platformaga ulash
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Yangi qo‘shilgan hamkor darhol katalogda paydo bo‘ladi va mijozlar tomonidan eskrou
                to‘lovi orqali bron qilinadi.
              </p>
            </div>

            {partnerSuccess && (
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>{partnerSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="partner-type" className="block text-xs font-medium text-slate-700 mb-1">
                  Hamkor turi
                </label>
                <select
                  id="partner-type"
                  value={partnerType}
                  onChange={(e) => setPartnerType(e.target.value as 'hotel' | 'guide')}
                  className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                >
                  <option value="hotel">Mehmonxona / Butik-otel</option>
                  <option value="guide">Gid agentligi / Ekskursiya byurosi</option>
                </select>
              </div>

              <div>
                <label htmlFor="partner-city" className="block text-xs font-medium text-slate-700 mb-1">
                  Shahar
                </label>
                <select
                  id="partner-city"
                  value={partnerCity}
                  onChange={(e) => setPartnerCity(e.target.value as CityName)}
                  className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                >
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="partner-name" className="block text-xs font-medium text-slate-700 mb-1">
                  Tashkilot nomi
                </label>
                <input
                  id="partner-name"
                  type="text"
                  placeholder="Masalan: Bibixonim Palace Hotel"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                />
                {partnerErrors.name && (
                  <p className="text-xs text-red-700 mt-1">{partnerErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="partner-rate" className="block text-xs font-medium text-slate-700 mb-1">
                  {partnerType === 'hotel' ? 'Bir kechalik narx (USD)' : 'Kunlik gid xizmati narxi (USD)'}
                </label>
                <input
                  id="partner-rate"
                  type="number"
                  min={20}
                  max={2500}
                  value={rateUsd}
                  onChange={(e) => setRateUsd(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm tabular-nums"
                />
                {partnerErrors.rateUsd && (
                  <p className="text-xs text-red-700 mt-1">{partnerErrors.rateUsd}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="partner-license" className="block text-xs font-medium text-slate-700 mb-1">
                  Davlat turizm litsenziya kodi
                </label>
                <input
                  id="partner-license"
                  type="text"
                  placeholder="UZ-HTL-0912 yoki GID-SMK-401"
                  value={licenseCode}
                  onChange={(e) => setLicenseCode(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm uppercase font-mono-tabular"
                />
                {partnerErrors.licenseCode && (
                  <p className="text-xs text-red-700 mt-1">{partnerErrors.licenseCode}</p>
                )}
              </div>

              <div>
                <label htmlFor="partner-contact" className="block text-xs font-medium text-slate-700 mb-1">
                  Mas’ul rahbar yoki bosh gid
                </label>
                <input
                  id="partner-contact"
                  type="text"
                  placeholder="Masalan: Jasur Alimov"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                />
                {partnerErrors.contactPerson && (
                  <p className="text-xs text-red-700 mt-1">{partnerErrors.contactPerson}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="partner-desc" className="block text-xs font-medium text-slate-700 mb-1">
                Xizmatlar va qulayliklar tavsifi
              </label>
              <textarea
                id="partner-desc"
                rows={3}
                placeholder="Joyning afzalliklari, tillar, nonushta yoki transfer imkoniyatlari haqida yozing..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 bg-white border border-slate-300 rounded-lg text-sm"
              />
              {partnerErrors.description && (
                <p className="text-xs text-red-700 mt-1">{partnerErrors.description}</p>
              )}
            </div>

            <label className="flex items-start gap-2.5 p-3.5 rounded-lg border border-slate-200 bg-white cursor-pointer">
              <input
                id="partner-standby-ready"
                type="checkbox"
                checked={standbyReady}
                onChange={(e) => setStandbyReady(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-[#1E40AF]"
              />
              <span className="text-xs">
                <span className="block font-semibold text-[#0F172A]">
                  15-daqiqalik Zaxira Birjasida navbatchilikka qo‘shish
                </span>
                <span className="text-slate-600">
                  Boshqa hamkorda uzilish bo‘lganda tezkor zaxira buyurtmalarini qabul qilish
                </span>
              </span>
            </label>

            <button
              type="submit"
              disabled={partnerSubmitting}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#1E40AF] hover:bg-[#1D4ED8] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {partnerSubmitting ? 'Saqlanmoqda...' : 'Hamkor sifatida qo‘shish'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
