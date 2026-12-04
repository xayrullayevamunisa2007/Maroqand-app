import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export type ActiveNavSection = 'classroom' | 'studio' | 'library' | 'analytics';

interface HeaderProps {
  activeSection: ActiveNavSection;
  onNavigate: (section: ActiveNavSection) => void;
  onStartCreateLesson: () => void;
}

export function Header({
  activeSection,
  onNavigate,
  onStartCreateLesson,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (section: ActiveNavSection) => {
    setMobileMenuOpen(false);
    onNavigate(section);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: Single clean text wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('classroom');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-2xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0284C7] rounded-sm"
        >
          LearnStack
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('classroom')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'classroom'
                ? 'text-[#0F172A] border-[#0284C7]'
                : 'border-transparent hover:text-[#0F172A] hover:border-slate-300'
            }`}
          >
            Darsxona
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('studio')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'studio'
                ? 'text-[#0F172A] border-[#0284C7]'
                : 'border-transparent hover:text-[#0F172A] hover:border-slate-300'
            }`}
          >
            Dars Konstruktori
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('library')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'library'
                ? 'text-[#0F172A] border-[#0284C7]'
                : 'border-transparent hover:text-[#0F172A] hover:border-slate-300'
            }`}
          >
            Darslar
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('analytics')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'analytics'
                ? 'text-[#0F172A] border-[#0284C7]'
                : 'border-transparent hover:text-[#0F172A] hover:border-slate-300'
            }`}
          >
            Tahlil
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartCreateLesson}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            Yangi Dars Yaratish
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 text-slate-700 hover:text-[#0F172A] rounded-lg border border-slate-200 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobil navigatsiya"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-2"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('classroom')}
            className="text-left py-2 text-sm font-medium text-slate-700 hover:text-[#0284C7]"
          >
            Jonli Darsxona
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('studio')}
            className="text-left py-2 text-sm font-medium text-slate-700 hover:text-[#0284C7]"
          >
            Dars Konstruktori
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('library')}
            className="text-left py-2 text-sm font-medium text-slate-700 hover:text-[#0284C7]"
          >
            Darslar Kutubxonasi
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('analytics')}
            className="text-left py-2 text-sm font-medium text-slate-700 hover:text-[#0284C7]"
          >
            Tejamkorlik va Tahlil
          </button>
        </nav>
      )}
    </header>
  );
}
