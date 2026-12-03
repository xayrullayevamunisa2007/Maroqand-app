import { Check, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type {
  CatalogCategory,
  CityName,
  GuideAgencyItem,
  HotelItem,
  TourPackageItem,
} from '../types/tourism';
import { formatUsd, formatUzs } from '../utils/bookingLogic';

interface CatalogSectionProps {
  hotels: HotelItem[];
  guideAgencies: GuideAgencyItem[];
  packages: TourPackageItem[];
  categoryFilter: CatalogCategory;
  cityFilter: CityName | 'Barchasi';
  onCategoryChange: (cat: CatalogCategory) => void;
  onCityChange: (city: CityName | 'Barchasi') => void;
  selectedHotelId: string | null;
  selectedGuideId: string | null;
  selectedPackageId: string | null;
  onSelectHotel: (hotel: HotelItem) => void;
  onSelectGuide: (guide: GuideAgencyItem) => void;
  onSelectPackage: (pkg: TourPackageItem) => void;
  onOpenCheckout: () => void;
  loading: boolean;
  error: string | null;
}

const CATEGORY_TABS: Array<{ id: CatalogCategory; label: string }> = [
  { id: 'all', label: 'Barchasi' },
  { id: 'hotel', label: 'Mehmonxonalar' },
  { id: 'guide', label: 'Gid Agentliklari' },
  { id: 'package', label: 'To‘liq Paketlar' },
];

const CITY_FILTERS: Array<CityName | 'Barchasi'> = [
  'Barchasi',
  'Samarqand',
  'Buxoro',
  'Xiva',
  'Toshkent',
  'Chimyon',
];

function MediaFrame({ src, alt, fallbackTitle }: { src: string; alt: string; fallbackTitle: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-200">
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-6 text-center bg-gradient-to-br from-slate-100 to-slate-200">
          <span className="font-display text-lg font-semibold text-slate-700">{fallbackTitle}</span>
        </div>
      )}
    </div>
  );
}

export function CatalogSection({
  hotels,
  guideAgencies,
  packages,
  categoryFilter,
  cityFilter,
  onCategoryChange,
  onCityChange,
  selectedHotelId,
  selectedGuideId,
  selectedPackageId,
  onSelectHotel,
  onSelectGuide,
  onSelectPackage,
  onOpenCheckout,
  loading,
  error,
}: CatalogSectionProps) {
  const filteredHotels =
    categoryFilter === 'all' || categoryFilter === 'hotel'
      ? hotels.filter((h) => cityFilter === 'Barchasi' || h.city === cityFilter)
      : [];

  const filteredGuides =
    categoryFilter === 'all' || categoryFilter === 'guide'
      ? guideAgencies.filter((g) => cityFilter === 'Barchasi' || g.city === cityFilter)
      : [];

  const filteredPackages =
    categoryFilter === 'all' || categoryFilter === 'package'
      ? packages.filter((p) => cityFilter === 'Barchasi' || p.city === cityFilter)
      : [];

  const activeHotel = hotels.find((h) => h.id === selectedHotelId) ?? null;
  const activeGuide = guideAgencies.find((g) => g.id === selectedGuideId) ?? null;
  const activePkg = packages.find((p) => p.id === selectedPackageId) ?? null;

  const isEmpty =
    !loading &&
    !error &&
    filteredHotels.length === 0 &&
    filteredGuides.length === 0 &&
    filteredPackages.length === 0;

  return (
    <section id="catalog-section" className="py-12 sm:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
              Hamkor mehmonxonalar va gid agentliklari
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-[65ch]">
              Har bir mehmonxona va gid agentligi bilan alohida yoki birgalikda yagona buyurtma
              tuzishingiz mumkin.
            </p>
          </div>

          {/* Interactive segmented filter tabs */}
          <div
            role="tablist"
            aria-label="Xizmat turlari bo‘yicha filtrlash"
            className="inline-flex max-w-full overflow-x-auto items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onCategoryChange(tab.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* City filter row */}
        <div className="flex flex-wrap items-center gap-2 mb-8 pb-4 border-b border-slate-200">
          <span className="text-xs font-semibold text-slate-500 mr-2">Shahar:</span>
          {CITY_FILTERS.map((city) => {
            const active = cityFilter === city;
            return (
              <button
                key={city}
                type="button"
                onClick={() => onCityChange(city)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {city === 'Barchasi' ? 'Barcha shaharlar' : city}
              </button>
            );
          })}
        </div>

        {/* Active Joint Itinerary Bar */}
        {(activeHotel || activeGuide || activePkg) && (
          <div
            data-testid="active-itinerary-bar"
            className="mb-8 p-4 sm:p-5 rounded-xl bg-white border border-[#1E40AF]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1E40AF]">
                <ShieldCheck className="w-4 h-4" />
                <span>Faol sayohat rejasi · Eskrou himoyasida</span>
              </div>
              <p className="text-sm font-medium text-[#0F172A] mt-1">
                {activePkg
                  ? `Paket: ${activePkg.title}`
                  : [
                      activeHotel ? `Mehmonxona: ${activeHotel.name}` : 'Mehmonxona tanlanmagan',
                      activeGuide ? `Gid: ${activeGuide.name}` : 'Gid agentligi qo‘shish mumkin',
                    ].join(' · ')}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCheckout}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Rasmiylashtirish va To‘lov
            </button>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="aspect-[4/3] bg-slate-200 animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-2/3 bg-slate-200 rounded animate-pulse" />
                  <div className="h-3 w-full bg-slate-100 rounded animate-pulse" />
                  <div className="h-9 w-full bg-slate-200 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="p-6 rounded-xl border border-red-200 bg-red-50 text-sm text-red-800">
            {error}
          </div>
        )}

        {isEmpty && (
          <div className="p-10 rounded-xl border border-slate-200 bg-white text-center">
            <p className="text-base font-semibold text-[#0F172A]">
              Tanlangan shahar yoki bo‘lim bo‘yicha natija topilmadi
            </p>
            <p className="text-sm text-slate-600 mt-1 mb-4">
              Barcha shaharlar va xizmatlarni ko‘rish uchun filtrni tozalang.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('all');
                onCityChange('Barchasi');
              }}
              className="px-4 py-2 text-sm font-medium bg-[#0F172A] text-white rounded-lg cursor-pointer"
            >
              Barchasini ko‘rsatish
            </button>
          </div>
        )}

        {/* Hotels Section */}
        {!loading && filteredHotels.length > 0 && (
          <div className="mb-12">
            <div className="flex items-baseline justify-between mb-5">
              <h3 className="text-lg font-semibold text-[#0F172A]">
                01. Tasdiqlangan mehmonxonalar
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                {filteredHotels.length} ta hamkor
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredHotels.map((hotel) => {
                const isSelected = selectedHotelId === hotel.id && !selectedPackageId;
                return (
                  <article
                    key={hotel.id}
                    className={`group rounded-xl bg-white border overflow-hidden flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 ${
                      isSelected ? 'border-[#1E40AF] ring-1 ring-[#1E40AF]' : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <MediaFrame
                        src={hotel.imageUrl}
                        alt={`${hotel.name} — ${hotel.city}`}
                        fallbackTitle={hotel.name}
                      />
                      <div className="p-5">
                        <div className="text-xs text-slate-500 mb-1.5 tabular-nums">
                          {hotel.city} · {hotel.stars} yulduz · {hotel.rating.toFixed(1)} ({hotel.reviewCount})
                        </div>
                        <h4 className="text-base font-semibold text-[#0F172A] leading-snug">
                          {hotel.name}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {hotel.roomType} · {hotel.breakfastIncluded ? 'Nonushta kiritilgan' : 'Xona'}
                        </p>
                        <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                          {hotel.description}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-base font-semibold text-[#0F172A] tabular-nums">
                          {formatUsd(hotel.nightlyRateUsd)}{' '}
                          <span className="text-xs font-normal text-slate-500">/ kecha</span>
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {formatUzs(hotel.nightlyRateUsd)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectHotel(hotel)}
                        className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-emerald-700 text-white'
                            : 'bg-[#0F172A] hover:bg-[#1E40AF] text-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        {isSelected ? 'Tanlandi' : 'Mehmonxonani tanlash'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Guide Agencies Section */}
        {!loading && filteredGuides.length > 0 && (
          <div className="mb-12">
            <div className="flex items-baseline justify-between mb-5">
              <h3 className="text-lg font-semibold text-[#0F172A]">
                02. Litsenziyalangan gid agentliklari
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                {filteredGuides.length} ta agentlik
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredGuides.map((guide) => {
                const isSelected = selectedGuideId === guide.id && !selectedPackageId;
                return (
                  <article
                    key={guide.id}
                    className={`group rounded-xl bg-white border overflow-hidden flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 ${
                      isSelected ? 'border-[#1E40AF] ring-1 ring-[#1E40AF]' : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <MediaFrame
                        src={guide.imageUrl}
                        alt={`${guide.name} — ${guide.city}`}
                        fallbackTitle={guide.name}
                      />
                      <div className="p-5">
                        <div className="text-xs text-slate-500 mb-1.5 tabular-nums">
                          {guide.city} · Litsenziya {guide.licenseCode} · {guide.completedTours} ta tur
                        </div>
                        <h4 className="text-base font-semibold text-[#0F172A] leading-snug">
                          {guide.name}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Bosh gid: {guide.leadGuide} · {guide.languages.join(', ')}
                        </p>
                        <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                          {guide.description}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-base font-semibold text-[#0F172A] tabular-nums">
                          {formatUsd(guide.dailyRateUsd)}{' '}
                          <span className="text-xs font-normal text-slate-500">/ kun</span>
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {guide.vehicleIncluded ? 'Transport kiritilgan' : 'Piyoda ekskursiya'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectGuide(guide)}
                        className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white border border-slate-300 text-[#0F172A] hover:border-[#1E40AF] hover:text-[#1E40AF]'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        {isSelected ? 'Biriktirildi' : 'Gidni biriktirish'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Curated Joint Packages */}
        {!loading && filteredPackages.length > 0 && (
          <div>
            <div className="flex items-baseline justify-between mb-5">
              <h3 className="text-lg font-semibold text-[#0F172A]">
                03. Mehmonxona + Gid tayyor paketlari
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                {filteredPackages.length} ta dastur
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredPackages.map((pkg) => {
                const isSelected = selectedPackageId === pkg.id;
                return (
                  <article
                    key={pkg.id}
                    className={`group rounded-xl bg-white border overflow-hidden flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 ${
                      isSelected ? 'border-[#1E40AF] ring-1 ring-[#1E40AF]' : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <MediaFrame
                        src={pkg.imageUrl}
                        alt={pkg.title}
                        fallbackTitle={pkg.title}
                      />
                      <div className="p-5">
                        <div className="text-xs text-slate-500 mb-1.5 tabular-nums">
                          {pkg.city} · {pkg.durationDays} kun · Mehmonxona va Gid kiritilgan
                        </div>
                        <h4 className="text-base font-semibold text-[#0F172A] leading-snug">
                          {pkg.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {pkg.includes.join(' · ')}
                        </p>
                        <p className="text-sm text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                          {pkg.description}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-base font-semibold text-[#0F172A] tabular-nums">
                          {formatUsd(pkg.packagePriceUsd)}{' '}
                          <span className="text-xs font-normal text-slate-500">/ paket</span>
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {formatUzs(pkg.packagePriceUsd)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectPackage(pkg)}
                        className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-700 text-white'
                            : 'bg-[#1E40AF] hover:bg-[#1D4ED8] text-white'
                        }`}
                      >
                        {isSelected ? 'Tanlandi' : 'Paketni bron qilish'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
