import { ArrowRight, Presentation } from 'lucide-react';
import { useState } from 'react';

interface HeroSectionProps {
  hoursSavedLabel: string;
  efficiencyRatio: number;
  avatarCount: number;
  lessonCount: number;
  onOpenClassroom: () => void;
  onOpenStudio: () => void;
}

export function HeroSection({
  hoursSavedLabel,
  efficiencyRatio,
  avatarCount,
  lessonCount,
  onOpenClassroom,
  onOpenStudio,
}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section id="top" className="pt-8 pb-12 sm:pt-12 sm:pb-14 border-b border-slate-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#0284C7] mb-3">
                Interaktiv O‘qitish Muhiti · Jonli Kod Doskasi va Savol-Javob
              </p>
              <h1
                className="font-display font-bold text-[#0F172A] leading-[1.08] tracking-tight mb-5"
                style={{ fontSize: 'clamp(2.15rem, 4vw, 3.45rem)', textWrap: 'balance' }}
              >
                Texnik konspekt va koddan 45 soniyada jonli dars
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-[54ch] mb-8">
                Murakkab dasturlash, algoritm va fan mavzularini kamera hamda uzoq montajlarsiz
                tayyorlang. Konspekt yoki kod namunasini kiriting — tizim ma’ruzachi ovozi,
                sinxron doska va real vaqtdagi savol-javobni yig‘ib beradi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenClassroom}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
              >
                Jonli Darsxonani sinash
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0F172A] bg-white border border-slate-300 hover:border-[#0284C7] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Presentation className="w-4 h-4 text-[#0284C7]" />
                Dars Konstruktoriga o‘tish
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative w-full h-full min-h-[260px] sm:min-h-[320px] lg:min-h-[360px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/studio_hero_classroom_1796303553964.jpg"
                  alt="Masofaviy ta'lim va raqamli dars tayyorlash studiyasi"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-100">
                  <span className="font-display text-2xl font-bold text-[#0F172A]">
                    LearnStack Dars Muhiti
                  </span>
                  <span className="text-sm text-slate-600 mt-1">
                    Interaktiv dars va sinxron kod doskasi
                  </span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent pt-10 p-5">
                <p className="text-sm font-semibold text-white">
                  Bitta konspekt → Sinxron kod doskasi, ovoz va interaktiv savol-javob
                </p>
                <p className="text-xs text-slate-200 mt-0.5">
                  Dastur yoki dars o‘zgarganda qayta yozib olish shart emas — matnni darhol yangilang
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column proof strip */}
        <div className="mt-8 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-2xl font-semibold text-[#0F172A] tabular-nums">{hoursSavedLabel}</p>
            <p className="text-xs text-slate-600 mt-1">
              Mavjud {lessonCount} ta darsda tejalgan tayyorgarlik vaqti
            </p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-[#0F172A] tabular-nums">{efficiencyRatio}x</p>
            <p className="text-xs text-slate-600 mt-1">
              An’anaviy video yozishga nisbatan ishlab chiqish tezligi
            </p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-[#0F172A] tabular-nums">{avatarCount} ta</p>
            <p className="text-xs text-slate-600 mt-1">
              Tayyor ma’ruzachi profillari va shaxsiy surat yuklash
            </p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-[#0F172A] tabular-nums">$0</p>
            <p className="text-xs text-slate-600 mt-1">
              Kod yoki mavzu yangilanganda qayta video olish xarajati
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
