import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { formatUsd } from '../utils/bookingLogic';

export type ActiveSection = 'catalog' | 'standby' | 'services' | 'bookings' | 'partners';

interface HeaderProps {
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection, filterCategory?: 'all' | 'hotel' | 'guide' | 'package') => void;
  hasActiveSelection: boolean;
  estimatedTotalUsd: number;
  onOpenCheckout: () => void;
}

export function Header({
  activeSection,
  onNavigate,
  hasActiveSelection,
  estimatedTotalUsd,
  onOpenCheckout,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (
    section: ActiveSection,
    filterCategory?: 'all' | 'hotel' | 'guide' | 'package'
  ) => {
    setMobileMenuOpen(false);
    onNavigate(section, filterCategory);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: Single clean text wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('catalog', 'all');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-2xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E40AF] rounded-sm"
        >
          Maroqand
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav aria-label="Asosiy navigatsiya" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => handleLinkClick('catalog', 'hotel')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              activeSection === 'catalog'
                ? 'text-[#0F172A] border-transparent hover:border-[#1E40AF]'
                : 'border-transparent hover:text-[#0F172A] hover:border-slate-300'
            }`}
          >
            Mehmonxonalar
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('catalog', 'guide')}
            className="py-1 border-b-2 border-transparent hover:text-[#0F172A] hover:border-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Gid Agentliklari
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('standby')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'standby'
                ? 'text-[#0F172A] border-[#1E40AF]'
                : 'border-transparent hover:text-[#0F172A] hover:border-slate-300'
            }`}
          >
            Zaxira Birjasi
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('bookings')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'bookings' || activeSection === 'partners'
                ? 'text-[#0F172A] border-[#1E40AF]'
                : 'border-transparent hover:text-[#0F172A] hover:border-slate-300'
            }`}
          >
            Buyurtmalar
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCheckout}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1E40AF] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
          >
            {hasActiveSelection ? `Bron qilish · ${formatUsd(estimatedTotalUsd)}` : 'Sayohatni bron qilish'}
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
            onClick={() => handleLinkClick('catalog', 'hotel')}
            className="text-left py-2 text-sm font-medium text-slate-700 hover:text-[#1E40AF]"
          >
            Mehmonxonalar
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('catalog', 'guide')}
            className="text-left py-2 text-sm font-medium text-slate-700 hover:text-[#1E40AF]"
          >
            Gid Agentliklari
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('standby')}
            className="text-left py-2 text-sm font-medium text-slate-700 hover:text-[#1E40AF]"
          >
            Zaxira Birjasi (15 daq)
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('bookings')}
            className="text-left py-2 text-sm font-medium text-slate-700 hover:text-[#1E40AF]"
          >
            Buyurtmalar va Hamkorlar
          </button>
        </nav>
      )}
    </header>
  );
}
