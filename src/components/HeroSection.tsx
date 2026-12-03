import { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { CityName } from '../types/tourism';

interface HeroSectionProps {
  selectedCity: CityName | 'Barchasi';
  checkIn: string;
  checkOut: string;
  guests: number;
  onSearchChange: (params: {
    city: CityName | 'Barchasi';
    checkIn: string;
    checkOut: string;
    guests: number;
  }) => void;
  onStartPlanning: () => void;
  hotelCount: number;
  agencyCount: number;
}

const CITIES: Array<CityName | 'Barchasi'> = [
  'Barchasi',
  'Samarqand',
  'Buxoro',
  'Xiva',
  'Toshkent',
  'Chimyon',
];

export function HeroSection({
  selectedCity,
  checkIn,
  checkOut,
  guests,
  onSearchChange,
  onStartPlanning,
  hotelCount,
  agencyCount,
}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section id="top" className="pt-8 pb-12 sm:pt-12 sm:pb-16 border-b border-slate-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Two-column balanced hero split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#1E40AF] mb-3">
                O‘z-o‘zini tiklovchi Sayohat Zanjiri · 15 daqiqalik Zaxira Birjasi
              </p>
              <h1
                className="font-display font-bold text-[#0F172A] leading-[1.08] tracking-tight mb-5"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', textWrap: 'balance' }}
              >
                Mehmonxona, gid va poyezd — bitta buzilmas zanjirda
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-[54ch] mb-8">
                Reys kechiksa, xona band bo‘lib qolsa yoki gid kelolmasa — tizim jadvalni avtomatik
                suradi va 15 daqiqada teng darajadagi zaxirani $0 qo‘shimcha to‘lovsiz biriktiradi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onStartPlanning}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
              >
                Sayohatni rejalashtirish
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="text-xs text-slate-500 tabular-nums">
                Atomic Eskrou · Afrosiyob & Reys sinxronizatsiyasi · Uzcard / Humo / Visa
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative w-full h-full min-h-[280px] sm:min-h-[340px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_samarkand_hotel_1796195937695.jpg"
                  alt="Samarqanddagi Registon Saroy butik-mehmonxonasi hovlisi"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200">
                  <span className="font-display text-2xl font-bold text-slate-800">
                    Registon Saroy · Samarqand
                  </span>
                  <span className="text-sm text-slate-600 mt-1">
                    Rasmiy hamkor mehmonxona va gidlar markazi
                  </span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent pt-10 p-5">
                <p className="text-sm font-medium text-white">
                  Registon Saroy Boutique · Samarqand
                </p>
                <p className="text-xs text-slate-200 mt-0.5">
                  Hamkor mehmonxona va Maroqand Gidlar Agentligi bilan bevosita integratsiya
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column interactive search & trip configurator strip */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onStartPlanning();
          }}
          className="mt-10 p-4 sm:p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label htmlFor="hero-city" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Yo‘nalish (Shahar)
            </label>
            <select
              id="hero-city"
              value={selectedCity}
              onChange={(e) =>
                onSearchChange({
                  city: e.target.value as CityName | 'Barchasi',
                  checkIn,
                  checkOut,
                  guests,
                })
              }
              className="w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm text-[#0F172A] focus:outline-2 focus:outline-[#1E40AF]"
            >
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city === 'Barchasi' ? 'Barcha shaharlar' : city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="hero-checkin" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kelish sanasi
            </label>
            <input
              id="hero-checkin"
              type="date"
              value={checkIn}
              onChange={(e) =>
                onSearchChange({
                  city: selectedCity,
                  checkIn: e.target.value,
                  checkOut,
                  guests,
                })
              }
              className="w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm text-[#0F172A] tabular-nums focus:outline-2 focus:outline-[#1E40AF]"
            />
          </div>

          <div>
            <label htmlFor="hero-checkout" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Ketish sanasi
            </label>
            <input
              id="hero-checkout"
              type="date"
              value={checkOut}
              onChange={(e) =>
                onSearchChange({
                  city: selectedCity,
                  checkIn,
                  checkOut: e.target.value,
                  guests,
                })
              }
              className="w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm text-[#0F172A] tabular-nums focus:outline-2 focus:outline-[#1E40AF]"
            />
          </div>

          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label htmlFor="hero-guests" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mehmonlar
              </label>
              <select
                id="hero-guests"
                value={guests}
                onChange={(e) =>
                  onSearchChange({
                    city: selectedCity,
                    checkIn,
                    checkOut,
                    guests: Number(e.target.value),
                  })
                }
                className="w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm text-[#0F172A] tabular-nums focus:outline-2 focus:outline-[#1E40AF]"
              >
                {[1, 2, 3, 4, 5, 6, 8].map((count) => (
                  <option key={count} value={count}>
                    {count} kishi
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="h-11 px-5 inline-flex items-center justify-center gap-2 bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              Qidirish
            </button>
          </div>
        </form>

        {/* Full-width 4-column proof strip */}
        <div className="mt-8 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-2xl font-semibold text-[#0F172A] tabular-nums">{hotelCount}</p>
            <p className="text-xs text-slate-600 mt-1">Zaxira fondiga ulangan mehmonxonalar</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-[#0F172A] tabular-nums">{agencyCount}</p>
            <p className="text-xs text-slate-600 mt-1">Navbatchi litsenziyalangan gid agentliklari</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-[#0F172A] tabular-nums">15 daq</p>
            <p className="text-xs text-slate-600 mt-1">Gid yoki xona uzilishida zaxira almashtirish SLA</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-[#0F172A] tabular-nums">$0</p>
            <p className="text-xs text-slate-600 mt-1">Reys kechikishida sayyoh uchun qo‘shimcha to‘lov</p>
          </div>
        </div>
      </div>
    </section>
  );
}
