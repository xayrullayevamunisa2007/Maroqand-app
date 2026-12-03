import { useCallback, useEffect, useState } from 'react';
import { BookingsAndPartnersView } from './components/BookingsAndPartnersView';
import { CatalogSection } from './components/CatalogSection';
import { CheckoutDrawer } from './components/CheckoutDrawer';
import { Header, type ActiveSection } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ServicesAndFooter } from './components/ServicesAndFooter';
import type {
  BookingRecord,
  CatalogCategory,
  CatalogResponse,
  CityName,
  GuideAgencyItem,
  HotelItem,
  TourPackageItem,
} from './types/tourism';
import { calculateBookingBreakdown, calculateStayNights } from './utils/bookingLogic';

export default function App() {
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<ActiveSection>('catalog');
  const [categoryFilter, setCategoryFilter] = useState<CatalogCategory>('all');
  const [cityFilter, setCityFilter] = useState<CityName | 'Barchasi'>('Barchasi');
  const [bookingsTab, setBookingsTab] = useState<'bookings' | 'standby' | 'partners'>('bookings');

  // Shared booking configuration state
  const [checkIn, setCheckIn] = useState('2026-12-18');
  const [checkOut, setCheckOut] = useState('2026-12-21');
  const [guests, setGuests] = useState(2);

  const [selectedHotelId, setSelectedHotelId] = useState<string | null>(null);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const loadAllData = useCallback(async () => {
    try {
      const [catRes, bookRes] = await Promise.all([
        fetch('/api/catalog'),
        fetch('/api/bookings'),
      ]);
      if (!catRes.ok || !bookRes.ok) {
        throw new Error('Ma’lumotlarni yuklashda xatolik');
      }
      const catJson = (await catRes.json()) as CatalogResponse;
      const bookJson = (await bookRes.json()) as { bookings: BookingRecord[] };
      setCatalog(catJson);
      setBookings(bookJson.bookings);
      setError(null);
    } catch {
      setError('Serverdan ma’lumotlarni yuklab bo‘lmadi. Sahifani yangilab ko‘ring.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAllData();
  }, [loadAllData]);

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigate = (
    section: ActiveSection,
    filterCategory?: 'all' | 'hotel' | 'guide' | 'package'
  ) => {
    setActiveSection(section);
    if (section === 'catalog') {
      if (filterCategory) setCategoryFilter(filterCategory);
      scrollToElement('catalog-section');
    } else if (section === 'standby') {
      setBookingsTab('standby');
      scrollToElement('bookings-partners-section');
    } else if (section === 'services') {
      scrollToElement('services-section');
    } else if (section === 'bookings') {
      setBookingsTab('bookings');
      scrollToElement('bookings-partners-section');
    } else if (section === 'partners') {
      setBookingsTab('partners');
      scrollToElement('bookings-partners-section');
    }
  };

  const handleSelectHotel = (hotel: HotelItem) => {
    setSelectedPackageId(null);
    setSelectedHotelId((prev) => (prev === hotel.id ? null : hotel.id));
  };

  const handleSelectGuide = (guide: GuideAgencyItem) => {
    setSelectedPackageId(null);
    setSelectedGuideId((prev) => (prev === guide.id ? null : guide.id));
  };

  const handleSelectPackage = (pkg: TourPackageItem) => {
    setSelectedPackageId(pkg.id);
    setSelectedHotelId(pkg.hotelId);
    setSelectedGuideId(pkg.guideAgencyId);
    setCheckoutOpen(true);
  };

  const hotels = catalog?.hotels ?? [];
  const guideAgencies = catalog?.guideAgencies ?? [];
  const packages = catalog?.packages ?? [];

  const activePkg = selectedPackageId
    ? packages.find((p) => p.id === selectedPackageId) ?? null
    : null;
  const activeHotel = activePkg
    ? hotels.find((h) => h.id === activePkg.hotelId) ?? null
    : hotels.find((h) => h.id === selectedHotelId) ?? null;
  const activeGuide = activePkg
    ? guideAgencies.find((g) => g.id === activePkg.guideAgencyId) ?? null
    : guideAgencies.find((g) => g.id === selectedGuideId) ?? null;

  const nights = Math.max(1, calculateStayNights(checkIn, checkOut));
  const hasActiveSelection = Boolean(activeHotel || activeGuide || activePkg);
  const estimatedPricing = calculateBookingBreakdown({
    nightlyRateUsd: activeHotel ? activeHotel.nightlyRateUsd : 0,
    nights: activeHotel ? nights : 0,
    guests,
    guideDailyRateUsd: activeGuide ? activeGuide.dailyRateUsd : 0,
    guideDays: activeGuide ? Math.min(2, nights) : 0,
    includeTransfer: true,
    includeInsurance: true,
    includeChainGuard: true,
    packageOverrideUsd: activePkg ? activePkg.packagePriceUsd : null,
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        activeSection={activeSection}
        onNavigate={handleNavigate}
        hasActiveSelection={hasActiveSelection}
        estimatedTotalUsd={estimatedPricing.totalUsd}
        onOpenCheckout={() => {
          if (!hasActiveSelection && hotels.length > 0) {
            setSelectedHotelId(hotels[0].id);
            if (guideAgencies.length > 0) {
              setSelectedGuideId(guideAgencies[0].id);
            }
          }
          setCheckoutOpen(true);
        }}
      />

      <main className="flex-1">
        <HeroSection
          selectedCity={cityFilter}
          checkIn={checkIn}
          checkOut={checkOut}
          guests={guests}
          onSearchChange={({ city, checkIn: nextIn, checkOut: nextOut, guests: nextGuests }) => {
            setCityFilter(city);
            setCheckIn(nextIn);
            setCheckOut(nextOut);
            setGuests(nextGuests);
          }}
          onStartPlanning={() => scrollToElement('catalog-section')}
          hotelCount={hotels.length || 5}
          agencyCount={guideAgencies.length || 5}
        />

        <CatalogSection
          hotels={hotels}
          guideAgencies={guideAgencies}
          packages={packages}
          categoryFilter={categoryFilter}
          cityFilter={cityFilter}
          onCategoryChange={setCategoryFilter}
          onCityChange={setCityFilter}
          selectedHotelId={selectedHotelId}
          selectedGuideId={selectedGuideId}
          selectedPackageId={selectedPackageId}
          onSelectHotel={handleSelectHotel}
          onSelectGuide={handleSelectGuide}
          onSelectPackage={handleSelectPackage}
          onOpenCheckout={() => setCheckoutOpen(true)}
          loading={loading}
          error={error}
        />

        <BookingsAndPartnersView
          activeTab={bookingsTab}
          onTabChange={setBookingsTab}
          bookings={bookings}
          hotels={hotels}
          guideAgencies={guideAgencies}
          onRefreshData={loadAllData}
        />

        <ServicesAndFooter
          onOpenPartnerPortal={() => {
            setBookingsTab('partners');
            scrollToElement('bookings-partners-section');
          }}
          onOpenCheckout={() => {
            if (!hasActiveSelection && hotels.length > 0) {
              setSelectedHotelId(hotels[0].id);
              if (guideAgencies.length > 0) setSelectedGuideId(guideAgencies[0].id);
            }
            setCheckoutOpen(true);
          }}
        />
      </main>

      <CheckoutDrawer
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        hotels={hotels}
        guideAgencies={guideAgencies}
        packages={packages}
        selectedHotelId={selectedHotelId}
        selectedGuideId={selectedGuideId}
        selectedPackageId={selectedPackageId}
        onChangeSelection={({ hotelId, guideId, packageId }) => {
          setSelectedHotelId(hotelId);
          setSelectedGuideId(guideId);
          setSelectedPackageId(packageId);
        }}
        checkIn={checkIn}
        checkOut={checkOut}
        guests={guests}
        onChangeDatesGuests={({ checkIn: nextIn, checkOut: nextOut, guests: nextGuests }) => {
          setCheckIn(nextIn);
          setCheckOut(nextOut);
          setGuests(nextGuests);
        }}
        onBookingCompleted={(newBooking) => {
          setBookings((prev) => [newBooking, ...prev]);
        }}
        onGoToBookings={() => {
          setBookingsTab('bookings');
          scrollToElement('bookings-partners-section');
        }}
      />
    </div>
  );
}
