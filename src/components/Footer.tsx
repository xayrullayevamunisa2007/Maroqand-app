export function Footer() {
  return (
    <footer className="bg-[#0F172A] text-slate-300 py-10 border-t border-slate-800">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-2xl font-bold text-white">LearnStack</p>
          <p className="text-xs text-slate-400 mt-1">
            Dasturchilar va Mualliflar uchun Interaktiv O‘quv Muhiti
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
          <span>Konspektdan Tayyor Darsga</span>
          <span>Sinxron Kod Doskasi</span>
          <span>Jonli Savol-Javob</span>
          <span>© 2026 LearnStack</span>
        </div>
      </div>
    </footer>
  );
}
