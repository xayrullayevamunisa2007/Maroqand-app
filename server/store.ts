import fs from 'node:fs';
import path from 'node:path';
import type {
  BookingRecord,
  GuideAgencyItem,
  HotelItem,
  TourPackageItem,
} from '../src/types/tourism.ts';

export interface StoreSchema {
  hotels: HotelItem[];
  guideAgencies: GuideAgencyItem[];
  packages: TourPackageItem[];
  bookings: BookingRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration');
}

const SEED_DATA: StoreSchema = {
  hotels: [
    {
      id: 'hotel-registan-palace',
      name: 'Registon Saroy Boutique',
      city: 'Samarqand',
      district: 'Registon maydoni, 14-uy',
      stars: 5,
      rating: 4.9,
      reviewCount: 248,
      nightlyRateUsd: 195,
      roomType: 'Deluxe Hovli Suite',
      maxGuests: 3,
      breakfastIncluded: true,
      freeCancellationHours: 48,
      amenities: ['Milliy va Yevropa nonushtasi', 'Issiq hovuz va spa', 'Tezyurar Wi-Fi', '24/7 Konsyerj'],
      description:
        'Registon majmuasidan atigi 350 metr masofada joylashgan an’anaviy naqshli hovli va zamonaviy qulayliklarga ega premium mehmonxona.',
      imageUrl: '/src/assets/images/hero_samarkand_hotel_1796195937695.jpg',
      partnerLicense: 'UZ-HTL-0412',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 12,
    },
    {
      id: 'hotel-samarkand-ulugbek',
      name: 'Afrosiyob Zaxira Residence',
      city: 'Samarqand',
      district: 'Universitet xiyoboni, 21-uy',
      stars: 5,
      rating: 4.9,
      reviewCount: 134,
      nightlyRateUsd: 215,
      roomType: 'Zaxira Executive Suite',
      maxGuests: 3,
      breakfastIncluded: true,
      freeCancellationHours: 48,
      amenities: ['15 daq zaxira xona kafolati', '24/7 kechki check-in', 'Tezyurar Wi-Fi', 'Nonushta'],
      description:
        'Zanjir Himoyasi Pro tizimi uchun maxsus zaxira xonalar fondiga ega 5 yulduzli Samarqand rezidensiyasi.',
      imageUrl: '/src/assets/images/hero_samarkand_hotel_1796195937695.jpg',
      partnerLicense: 'UZ-HTL-0719',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 9,
    },
    {
      id: 'hotel-bukhara-riad',
      name: 'Minorai Kalon Riad',
      city: 'Buxoro',
      district: 'Labi Hovuz mavzesi, 7-uy',
      stars: 5,
      rating: 4.9,
      reviewCount: 192,
      nightlyRateUsd: 165,
      roomType: 'Tarixiy Yog‘ochli Suite',
      maxGuests: 2,
      breakfastIncluded: true,
      freeCancellationHours: 48,
      amenities: ['O‘ymakor yog‘och interyer', 'Ichki bog‘ terrasa', 'Transfer kutib olish', 'Milliy choyxona'],
      description:
        'XIX asr savdogarlar saroyi asosida qayta tiklangan, Buxoro me’morchiligi ruhini saqlagan osoyishta butik-mehmonxona.',
      imageUrl: '/src/assets/images/hotel_bukhara_riad_1796195937975.jpg',
      partnerLicense: 'UZ-HTL-0289',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 11,
    },
    {
      id: 'hotel-bukhara-sulton',
      name: 'Nodir Devonbegi Zaxira Saroy',
      city: 'Buxoro',
      district: 'Mehtar Anbar ko‘chasi, 19-uy',
      stars: 5,
      rating: 4.8,
      reviewCount: 98,
      nightlyRateUsd: 175,
      roomType: 'Heritage Courtyard Suite',
      maxGuests: 3,
      breakfastIncluded: true,
      freeCancellationHours: 48,
      amenities: ['Tezkor zaxira joylashtirish', 'Hovli terrasa', 'Nonushta', 'Wi-Fi'],
      description:
        'Buxoro eski shahrida zaxira xonalarni 15 daqiqa ichida tasdiqlovchi hamkor tarixiy mehmonxona.',
      imageUrl: '/src/assets/images/hotel_bukhara_riad_1796195937975.jpg',
      partnerLicense: 'UZ-HTL-0840',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 10,
    },
    {
      id: 'hotel-tashkent-skyline',
      name: 'Navoiy Avenue Grand Hotel',
      city: 'Toshkent',
      district: 'Amir Temur shoh ko‘chasi, 42',
      stars: 5,
      rating: 4.8,
      reviewCount: 410,
      nightlyRateUsd: 210,
      roomType: 'Executive City View',
      maxGuests: 3,
      breakfastIncluded: true,
      freeCancellationHours: 24,
      amenities: ['Biznes-lounge', 'Fitnes va sauna', 'Aeroport VIP kutib olish', 'Kechki restoran'],
      description:
        'Poytaxt markazida joylashgan zamonaviy besh yulduzli mehmonxona. Ishbilarmon sayohatchilar va VIP mehmonlar uchun ideal tanlov.',
      imageUrl: '/src/assets/images/hotel_tashkent_modern_1796195938232.jpg',
      partnerLicense: 'UZ-HTL-0105',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 10,
    },
    {
      id: 'hotel-tashkent-silk',
      name: 'Shayxontohur Premier Zaxira',
      city: 'Toshkent',
      district: 'Navoiy ko‘chasi, 18',
      stars: 5,
      rating: 4.9,
      reviewCount: 162,
      nightlyRateUsd: 220,
      roomType: 'Premier Lounge Suite',
      maxGuests: 3,
      breakfastIncluded: true,
      freeCancellationHours: 48,
      amenities: ['Tungi reys kutib olish', '10 daq zaxira xona', 'Spa', 'Nonushta'],
      description:
        'Toshkent xalqaro aeroporti reyslari kechikkanda tungi check-in va zaxira xona taqdim etuvchi hamkor otel.',
      imageUrl: '/src/assets/images/hotel_tashkent_modern_1796195938232.jpg',
      partnerLicense: 'UZ-HTL-0902',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 8,
    },
    {
      id: 'hotel-chimgan-alpine',
      name: 'Amirsoy Tog‘ Chalet',
      city: 'Chimyon',
      district: 'Bo‘stonliq tumani, Chimyondara',
      stars: 4,
      rating: 4.9,
      reviewCount: 175,
      nightlyRateUsd: 240,
      roomType: 'Panoramali Tog‘ Kotteji',
      maxGuests: 4,
      breakfastIncluded: true,
      freeCancellationHours: 72,
      amenities: ['Kaminli zal', 'Tog‘ chang‘i yo‘lagi yaqini', 'Isitilgan terrasa', 'Oila uchun keng xonalar'],
      description:
        'Tyan-Shan tizmasining musaffo havosi va qorli cho‘qqilariga qaragan kedr yog‘ochidan qurilgan tog‘ dam olish maskani.',
      imageUrl: '/src/assets/images/hotel_chimgan_resort_1796195939521.jpg',
      partnerLicense: 'UZ-HTL-0633',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 14,
    },
    {
      id: 'hotel-chimgan-reserve',
      name: 'Beldersoy Pine Lodge',
      city: 'Chimyon',
      district: 'Beldersoy darasi, 5-uy',
      stars: 4,
      rating: 4.8,
      reviewCount: 84,
      nightlyRateUsd: 250,
      roomType: 'Alpine Reserve Villa',
      maxGuests: 4,
      breakfastIncluded: true,
      freeCancellationHours: 48,
      amenities: ['Zaxira tog‘ villasi', '4x4 transfer', 'Isitiladigan hovuz', 'Nonushta'],
      description:
        'Tog‘ mavsumida overbooking holatlarida zaxira villa taqdim etuvchi ekoturizm rezidensiyasi.',
      imageUrl: '/src/assets/images/hotel_chimgan_resort_1796195939521.jpg',
      partnerLicense: 'UZ-HTL-0918',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 13,
    },
    {
      id: 'hotel-khiva-ichan',
      name: 'Ichan Qal’a Darvoza Hotel',
      city: 'Xiva',
      district: 'Ota Darvoza ko‘chasi, 3-uy',
      stars: 4,
      rating: 4.8,
      reviewCount: 138,
      nightlyRateUsd: 135,
      roomType: 'Kalta Minor Manzarali Xona',
      maxGuests: 2,
      breakfastIncluded: true,
      freeCancellationHours: 48,
      amenities: ['Qal’a ichidagi joylashuv', 'Tom usti nonushta', 'Milliy hunarmandchilik burchagi', 'Wi-Fi'],
      description:
        'YUNESKO ro‘yxatidagi Ichan Qal’a devorlari ichida, quyosh botishini tomdan tomosha qilish mumkin bo‘lgan shinam mehmonxona.',
      imageUrl: '/src/assets/images/package_khiva_sunset_1796195941372.jpg',
      partnerLicense: 'UZ-HTL-0518',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 12,
    },
    {
      id: 'hotel-khiva-palvon',
      name: 'Pahlavon Mahmud Boutique',
      city: 'Xiva',
      district: 'Polvon Darvoza, 11-uy',
      stars: 4,
      rating: 4.9,
      reviewCount: 91,
      nightlyRateUsd: 148,
      roomType: 'Minaret View Suite',
      maxGuests: 3,
      breakfastIncluded: true,
      freeCancellationHours: 48,
      amenities: ['15 daq zaxira xona', 'Tom usti terrasa', 'Nonushta', 'Wi-Fi'],
      description:
        'Xiva qal’asida tezkor zaxira joylashtirish tarmog‘iga ulangan milliy uslubdagi mehmonxona.',
      imageUrl: '/src/assets/images/package_khiva_sunset_1796195941372.jpg',
      partnerLicense: 'UZ-HTL-0944',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 10,
    },
  ],
  guideAgencies: [
    {
      id: 'guide-maroqand-guild',
      name: 'Maroqand Tarixiy Gidlar Agentligi',
      city: 'Samarqand',
      leadGuide: 'Aziza Rustamova',
      licenseCode: 'GID-SMK-204',
      rating: 5.0,
      completedTours: 640,
      dailyRateUsd: 95,
      languages: ['O‘zbek', 'Ingliz', 'Rus', 'Fransuz'],
      specialties: ['Temuriylar me’morchiligi', 'Afrosiyob muzeyi', 'Hunarmand ustaxonalari'],
      vehicleIncluded: true,
      description:
        'Rasmiy akkreditatsiyadan o‘tgan tarixchi gidlar jamoasi. Navbatsiz muzey chiptalari va shaxsiy transport bilan xizmat ko‘rsatadi.',
      imageUrl: '/src/assets/images/guide_silkroad_agency_1796195939512.jpg',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 10,
    },
    {
      id: 'guide-samarkand-standby',
      name: 'Ulug‘bek Zaxira Gidlari Byurosi',
      city: 'Samarqand',
      leadGuide: 'Rustam Qodirov',
      licenseCode: 'GID-SMK-512',
      rating: 4.9,
      completedTours: 418,
      dailyRateUsd: 105,
      languages: ['O‘zbek', 'Ingliz', 'Rus', 'Ispan'],
      specialties: ['15 daqiqalik zaxira chiqish', 'Registon & Shohi Zinda', 'Vokzal kutib olish'],
      vehicleIncluded: true,
      description:
        'Samarqandda navbatchi gidlar shtabiga ega agentlik. Asosiy gid band bo‘lganda 10 daqiqada joyiga yetib boradi.',
      imageUrl: '/src/assets/images/guide_silkroad_agency_1796195939512.jpg',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 8,
    },
    {
      id: 'guide-bukhara-caravan',
      name: 'Ark Karvon Gidlar Byurosi',
      city: 'Buxoro',
      leadGuide: 'Jamshid To‘rayev',
      licenseCode: 'GID-BHK-118',
      rating: 4.9,
      completedTours: 512,
      dailyRateUsd: 85,
      languages: ['O‘zbek', 'Ingliz', 'Nemis', 'Rus'],
      specialties: ['Buxoro amirligi tarixi', 'Gastronomik sayohat', 'Zardo‘zlik ustaxonalari'],
      vehicleIncluded: false,
      description:
        'Eski shahar bo‘ylab piyoda ekskursiyalar, yashirin karvonsaroylar va milliy taomlar degustatsiyasi bo‘yicha yetakchi agentlik.',
      imageUrl: '/src/assets/images/hotel_bukhara_riad_1796195937975.jpg',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 12,
    },
    {
      id: 'guide-bukhara-standby',
      name: 'Labi Hovuz Navbatchi Gidlari',
      city: 'Buxoro',
      leadGuide: 'Nilufar Sharipova',
      licenseCode: 'GID-BHK-309',
      rating: 4.9,
      completedTours: 274,
      dailyRateUsd: 92,
      languages: ['O‘zbek', 'Ingliz', 'Fransuz', 'Rus'],
      specialties: ['Tezkor zaxira ekskursiya', 'Buxoro hunarmandchiligi', 'Kechki sayr'],
      vehicleIncluded: true,
      description:
        'Buxoro shahrida tezkor zaxira birjasiga ulangan ko‘p tilli sertifikatlangan gidlar jamoasi.',
      imageUrl: '/src/assets/images/guide_silkroad_agency_1796195939512.jpg',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 9,
    },
    {
      id: 'guide-tashkent-diplomat',
      name: 'Poytaxt VIP Ekskursiya Markazi',
      city: 'Toshkent',
      leadGuide: 'Kamoliddin Alimov',
      licenseCode: 'GID-TSH-087',
      rating: 4.9,
      completedTours: 390,
      dailyRateUsd: 110,
      languages: ['O‘zbek', 'Ingliz', 'Koreys', 'Rus'],
      specialties: ['Modernizm va metro', 'Chorsu gastronomiyasi', 'Biznes delegatsiyalar'],
      vehicleIncluded: true,
      description:
        'Xalqaro mehmonlar va korporativ delegatsiyalar uchun protokol darajasidagi gidlik va qulay sedan xizmati.',
      imageUrl: '/src/assets/images/hotel_tashkent_modern_1796195938232.jpg',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 11,
    },
    {
      id: 'guide-tashkent-standby',
      name: 'Chorsu Express Gidlar Guruhi',
      city: 'Toshkent',
      leadGuide: 'Bekzod Raximov',
      licenseCode: 'GID-TSH-415',
      rating: 4.8,
      completedTours: 215,
      dailyRateUsd: 100,
      languages: ['O‘zbek', 'Ingliz', 'Turk', 'Rus'],
      specialties: ['Aeroport kutib olish', 'Zaxira VIP tarjimon', 'Shahar bo‘ylab sayr'],
      vehicleIncluded: true,
      description:
        'Toshkent aeroporti va vokzalida 15 daqiqa ichida zaxira gid va mashina chiqaruvchi tezkor agentlik.',
      imageUrl: '/src/assets/images/guide_silkroad_agency_1796195939512.jpg',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 10,
    },
    {
      id: 'guide-chimgan-alpine',
      name: 'Tian-Shan Tog‘ Gidlari',
      city: 'Chimyon',
      leadGuide: 'Sardorbek Mirzayev',
      licenseCode: 'GID-CHM-312',
      rating: 4.9,
      completedTours: 285,
      dailyRateUsd: 120,
      languages: ['O‘zbek', 'Ingliz', 'Rus'],
      specialties: ['Tog‘ trekkingi', 'Chorvoq panoramasi', 'Xavfsiz alpinizm'],
      vehicleIncluded: true,
      description:
        'Qutqaruv sertifikatiga ega tog‘ yo‘lboshchilari, 4x4 yo‘ltanlamas transport va piknik jihozlari bilan to‘liq ta’minlaydi.',
      imageUrl: '/src/assets/images/hotel_chimgan_resort_1796195939521.jpg',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 14,
    },
    {
      id: 'guide-chimgan-standby',
      name: 'Chorvoq Alpine Zaxira Jamoasi',
      city: 'Chimyon',
      leadGuide: 'Timur Xolmatov',
      licenseCode: 'GID-CHM-488',
      rating: 4.8,
      completedTours: 164,
      dailyRateUsd: 125,
      languages: ['O‘zbek', 'Ingliz', 'Rus'],
      specialties: ['4x4 zaxira ekipaj', 'Amirsoy marshruti', 'Xavfsiz trekking'],
      vehicleIncluded: true,
      description:
        'Tog‘ hududida ob-havo yoki transport nosozligida zudlik bilan o‘rinbosarlik qiluvchi navbatchi gidlar.',
      imageUrl: '/src/assets/images/hotel_chimgan_resort_1796195939521.jpg',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 12,
    },
    {
      id: 'guide-khiva-oasis',
      name: 'Xorazm Merosi Gidlar Jamoasi',
      city: 'Xiva',
      leadGuide: 'Dilnoza Matyakubova',
      licenseCode: 'GID-KHV-156',
      rating: 4.9,
      completedTours: 428,
      dailyRateUsd: 80,
      languages: ['O‘zbek', 'Ingliz', 'Yapon', 'Rus'],
      specialties: ['Ichan Qal’a sirlari', 'Xorazm musiqasi', 'Qadimiy qal’alar safari'],
      vehicleIncluded: true,
      description:
        'Xiva va Qoraqalpog‘istonning qadimiy qal’alari bo‘ylab chuqur ilmiy va madaniy sayohatlar tashkilotchisi.',
      imageUrl: '/src/assets/images/package_khiva_sunset_1796195941372.jpg',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 11,
    },
    {
      id: 'guide-khiva-standby',
      name: 'Kalta Minor Zaxira Gidlari',
      city: 'Xiva',
      leadGuide: 'Murodjon Allaberganov',
      licenseCode: 'GID-KHV-377',
      rating: 4.9,
      completedTours: 210,
      dailyRateUsd: 88,
      languages: ['O‘zbek', 'Ingliz', 'Rus'],
      specialties: ['Tezkor zaxira gidlik', 'Ayoz Qal’a safari', 'Vokzal transferi'],
      vehicleIncluded: true,
      description:
        'Urganch aeroporti va Xiva vokzalida kechikkan sayyohlarni kutib olish hamda zaxira gidlik xizmati.',
      imageUrl: '/src/assets/images/guide_silkroad_agency_1796195939512.jpg',
      verified: true,
      standbyReady: true,
      standbySlaMinutes: 9,
    },
  ],
  packages: [
    {
      id: 'pkg-samarkand-grand',
      title: 'Samarqand Premium Ekspeditsiyasi',
      city: 'Samarqand',
      durationDays: 3,
      hotelId: 'hotel-registan-palace',
      guideAgencyId: 'guide-maroqand-guild',
      packagePriceUsd: 720,
      highlights: ['Registon kechki tomoshasi', 'Shohi Zinda ekskursiyasi', 'Konigil qog‘oz fabrikasi'],
      includes: ['2 kecha 5★ mehmonxona', 'Shaxsiy litsenziyalangan gid', 'Afrosiyob vokzal transferi'],
      description:
        'Registon Saroy mehmonxonasi va Maroqand Tarixiy Gidlar Agentligi hamkorligidagi tayyor 3 kunlik mukammal dastur.',
      imageUrl: '/src/assets/images/hero_samarkand_hotel_1796195937695.jpg',
    },
    {
      id: 'pkg-khiva-heritage',
      title: 'Xiva Oltin Quyosh Sayohati',
      city: 'Xiva',
      durationDays: 3,
      hotelId: 'hotel-khiva-ichan',
      guideAgencyId: 'guide-khiva-oasis',
      packagePriceUsd: 540,
      highlights: ['Ichan Qal’a to‘liq yo‘llanmasi', 'Ayoz Qal’a safari', 'Xorazm tuxum barak kechasi'],
      includes: ['2 kecha Ichan Qal’a ichida', 'Sertifikatlangan gid va haydovchi', 'Barcha muzey chiptalari'],
      description:
        'Qadimiy Xorazm madaniyati, cho‘l qal’alari va milliy gastronomiyani birlashtirgan kafolatlangan tur paketi.',
      imageUrl: '/src/assets/images/package_khiva_sunset_1796195941372.jpg',
    },
    {
      id: 'pkg-chimgan-retreat',
      title: 'Chimyon Tog‘ va Dam Olish Paketi',
      city: 'Chimyon',
      durationDays: 2,
      hotelId: 'hotel-chimgan-alpine',
      guideAgencyId: 'guide-chimgan-alpine',
      packagePriceUsd: 610,
      highlights: ['Amirsoy dor yo‘li', 'Tog‘ cho‘qqisida nonushta', 'Chorvoq bo‘ylab sayr'],
      includes: ['1 kecha tog‘ chaleti', 'Tog‘ gidi va 4x4 transport', 'Tibbiy sayohat sug‘urtasi'],
      description:
        'Toshkentdan bor-yo‘g‘i 90 daqiqalik masofada joylashgan oilaviy va xavfsiz tog‘ hordig‘i.',
      imageUrl: '/src/assets/images/hotel_chimgan_resort_1796195939521.jpg',
    },
  ],
  bookings: [
    {
      reference: 'MRQ-842910',
      createdAt: '2026-11-28T10:15:00.000Z',
      city: 'Samarqand',
      checkIn: '2026-12-18',
      checkOut: '2026-12-21',
      guests: 2,
      transitCode: 'Afrosiyob #762',
      scheduledCheckInTime: '14:00',
      scheduledGuideTime: '16:00',
      delayHours: 0,
      hotelId: 'hotel-registan-palace',
      hotelName: 'Registon Saroy Boutique',
      guideAgencyId: 'guide-maroqand-guild',
      guideAgencyName: 'Maroqand Tarixiy Gidlar Agentligi',
      packageId: null,
      packageTitle: null,
      includeTransfer: true,
      includeInsurance: true,
      includeChainGuard: true,
      promoCode: 'IPAK10',
      guestName: 'Madina Akbarova',
      guestEmail: 'madina.akbarova@example.uz',
      guestPhone: '+998 90 321 11 22',
      specialRequests: 'Yuqori qavatdagi hovli manzarali xona va ingliz tilida gid',
      paymentBrand: 'Uzcard',
      maskedCard: '•••• 9012',
      paymentReceiptToken: 'ESCRW-9F4A2C81B0D7',
      pricing: {
        nights: 3,
        guideDays: 3,
        hotelSubtotal: 585,
        guideSubtotal: 285,
        transferFee: 45,
        insuranceFee: 36,
        chainGuardFee: 51,
        serviceFee: 34,
        discountAmount: 95,
        totalUsd: 941,
        escrowProtectedUsd: 941,
      },
      hotelConfirmed: true,
      guideConfirmed: true,
      autoHealed: false,
      chainEvents: [
        {
          id: 'EVT-INIT842',
          timestamp: '2026-11-28T10:15:00.000Z',
          type: 'chain_created',
          title: 'Bog‘langan (Atomic) Zanjir himoyasi faollashtirildi',
          detail: 'Afrosiyob #762, Registon Saroy Boutique (14:00) va Maroqand Gidlar (16:00) eskrou shartnomasiga ulandi.',
          slaMinutes: 0,
          coveredByEscrowUsd: 0,
        },
      ],
      status: 'Tasdiqlangan',
    },
  ],
};

function backfillStore(parsed: StoreSchema): StoreSchema {
  const existingHotelIds = new Set(parsed.hotels.map((h) => h.id));
  const mergedHotels = [
    ...parsed.hotels.map((h) => ({
      ...h,
      standbyReady: h.standbyReady ?? true,
      standbySlaMinutes: h.standbySlaMinutes ?? 12,
    })),
    ...SEED_DATA.hotels.filter((seedHotel) => !existingHotelIds.has(seedHotel.id)),
  ];

  const existingGuideIds = new Set(parsed.guideAgencies.map((g) => g.id));
  const mergedGuides = [
    ...parsed.guideAgencies.map((g) => ({
      ...g,
      standbyReady: g.standbyReady ?? true,
      standbySlaMinutes: g.standbySlaMinutes ?? 10,
    })),
    ...SEED_DATA.guideAgencies.filter((seedGuide) => !existingGuideIds.has(seedGuide.id)),
  ];

  const migratedBookings = parsed.bookings.map((b) => ({
    ...b,
    transitCode: b.transitCode ?? 'Afrosiyob #762',
    scheduledCheckInTime: b.scheduledCheckInTime ?? '14:00',
    scheduledGuideTime: b.scheduledGuideTime ?? '16:00',
    delayHours: b.delayHours ?? 0,
    includeChainGuard: b.includeChainGuard ?? true,
    autoHealed: b.autoHealed ?? false,
    chainEvents: Array.isArray(b.chainEvents) ? b.chainEvents : [],
    pricing: {
      ...b.pricing,
      chainGuardFee: b.pricing?.chainGuardFee ?? 0,
    },
  }));

  return {
    hotels: mergedHotels,
    guideAgencies: mergedGuides,
    packages: parsed.packages?.length ? parsed.packages : SEED_DATA.packages,
    bookings: migratedBookings,
  };
}

function ensureStore(): StoreSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(SEED_DATA, null, 2), 'utf-8');
    return structuredClone(SEED_DATA);
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreSchema;
    if (!Array.isArray(parsed.hotels) || !Array.isArray(parsed.guideAgencies) || !Array.isArray(parsed.bookings)) {
      throw new Error('Corrupt store');
    }
    return backfillStore(parsed);
  } catch {
    fs.writeFileSync(STORE_PATH, JSON.stringify(SEED_DATA, null, 2), 'utf-8');
    return structuredClone(SEED_DATA);
  }
}

export function readStore(): StoreSchema {
  return ensureStore();
}

export function writeStore(nextState: StoreSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = path.resolve(DATA_DIR, `store.${process.pid}.tmp`);
  if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temporary file path');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(nextState, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}
