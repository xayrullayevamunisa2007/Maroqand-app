interface ServicesAndFooterProps {
  onOpenPartnerPortal: () => void;
  onOpenCheckout: () => void;
}

const CORE_SERVICES = [
  {
    num: '01',
    title: 'Eskrou himoyalangan to‘lov tizimi',
    desc: 'Uzcard, Humo, Visa va Mastercard orqali to‘langan mablag‘ sayohatchi mehmonxonaga joylashib, gid xizmati boshlanguniga qadar bank darajasidagi eskrou hisobida saqlanadi.',
    metric: '100% mablag‘ kafolati · HMAC-SHA256 raqamli chek',
  },
  {
    num: '02',
    title: 'Mehmonxona va gid agentligi sinxronizatsiyasi',
    desc: 'Ikkala tomon ham bitta buyurtma raqami ostida ishlaydi: gid sizning reysingiz va mehmonxonaga joylashish vaqtingizni oldindan ko‘radi.',
    metric: 'Yagona bron kodi · Ikki tomonlama tasdiq',
  },
  {
    num: '03',
    title: 'VIP Transfer va tezyurar poyezd chiptalari',
    desc: 'Toshkent, Samarqand va Buxoro o‘rtasida Afrosiyob chiptalari hamda aeroportdan to‘g‘ridan-to‘g‘ri mehmonxona eshigigacha shaxsiy avtomobil xizmati.',
    metric: '24/7 kutib olish · Belgilangan narx',
  },
  {
    num: '04',
    title: 'Korporativ delegatsiyalar va guruh turlari',
    desc: 'Xalqaro mehmonlar, konferensiyalar va oilaviy sayohatlar uchun 16 kishigacha bo‘lgan xona zaxirasi hamda ko‘p tilli tarjimon-gidlar.',
    metric: '7 tilda gidlik · Rasmiy hisob-faktura',
  },
];

export function ServicesAndFooter({
  onOpenPartnerPortal,
  onOpenCheckout,
}: ServicesAndFooterProps) {
  return (
    <>
      <section id="services-section" className="py-12 sm:py-16 bg-[#F8FAFC] border-t border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
                Sayohatchilar va agentliklar uchun eng katta xizmatlar
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                Har bir bosqich — xona band qilishdan tortib muzey ekskursiyasi va xavfsiz
                to‘lovgacha — yagona tizimda muvofiqlashtirilgan.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onOpenCheckout}
                  className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  Buyurtma boshlash
                </button>
                <button
                  type="button"
                  onClick={onOpenPartnerPortal}
                  className="px-4 py-2.5 text-xs sm:text-sm font-medium text-[#0F172A] bg-white border border-slate-300 hover:border-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                >
                  Hamkor bo‘lish
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {CORE_SERVICES.map((srv) => (
                <div
                  key={srv.num}
                  className="p-6 rounded-xl bg-white border border-slate-200 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-base font-semibold text-[#0F172A]">
                      {srv.num}. {srv.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{srv.desc}</p>
                  </div>
                  <p className="text-xs font-medium text-slate-500 mt-4 pt-3 border-t border-slate-100">
                    {srv.metric}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#0F172A] text-slate-300 py-10 border-t border-slate-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-2xl font-bold text-white">Maroqand</p>
            <p className="text-xs text-slate-400 mt-1">
              O‘zbekiston mehmonxonalari va rasmiy gid agentliklari ekotizimi · Toshkent, Amir
              Temur ko‘chasi, 108
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <span>256-bit shifrlangan to‘lov</span>
            <span>Litsenziyalangan gidlar</span>
            <span>+998 71 200 45 00</span>
            <span>© 2026 Maroqand Travel</span>
          </div>
        </div>
      </footer>
    </>
  );
}
