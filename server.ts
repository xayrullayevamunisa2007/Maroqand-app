import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { readStore, writeStore } from './server/store.ts';
import {
  calculateBookingBreakdown,
  calculateStayNights,
  detectPaymentBrand,
  sanitizeCardDigits,
  validateBookingInput,
} from './src/utils/bookingLogic.ts';
import { resolveChainDisruption } from './src/utils/selfHealingEngine.ts';
import type {
  BookingRecord,
  CityName,
  DisruptionType,
  GuideAgencyItem,
  HotelItem,
} from './src/types/tourism.ts';

const PORT = Number(process.env.PORT ?? 3000);
const PAYMENT_SIGNING_SECRET =
  process.env.PAYMENT_SIGNING_SECRET || crypto.randomBytes(32).toString('hex');

const VALID_CITIES: CityName[] = ['Samarqand', 'Buxoro', 'Xiva', 'Toshkent', 'Chimyon'];

function createPaymentReceiptToken(reference: string, totalUsd: number, maskedCard: string): string {
  const hmac = crypto
    .createHmac('sha256', PAYMENT_SIGNING_SECRET)
    .update(`${reference}:${totalUsd}:${maskedCard}`)
    .digest('hex')
    .slice(0, 12)
    .toUpperCase();
  return `ESCRW-${hmac}`;
}

function generateBookingReference(): string {
  const randomDigits = crypto.randomInt(100000, 999999);
  return `MRQ-${randomDigits}`;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/catalog', (_req, res) => {
    const store = readStore();
    res.json({
      hotels: store.hotels,
      guideAgencies: store.guideAgencies,
      packages: store.packages,
      summary: {
        totalHotels: store.hotels.length,
        totalAgencies: store.guideAgencies.length,
        totalPackages: store.packages.length,
        standbyHotels: store.hotels.filter((h) => h.standbyReady !== false).length,
        standbyAgencies: store.guideAgencies.filter((g) => g.standbyReady !== false).length,
        escrowCoveragePercent: 100,
      },
    });
  });

  app.get('/api/bookings', (req, res) => {
    const store = readStore();
    const refQuery = typeof req.query.ref === 'string' ? req.query.ref.trim().toUpperCase() : '';
    const list = refQuery
      ? store.bookings.filter((b) => b.reference.toUpperCase() === refQuery)
      : store.bookings;

    res.json({ bookings: list });
  });

  app.post('/api/bookings', (req, res) => {
    const body = req.body ?? {};
    if (typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({ error: 'Noto‘g‘ri so‘rov formati.' });
      return;
    }

    const hotelId = typeof body.hotelId === 'string' && body.hotelId.trim() ? body.hotelId.trim() : null;
    const guideAgencyId =
      typeof body.guideAgencyId === 'string' && body.guideAgencyId.trim()
        ? body.guideAgencyId.trim()
        : null;
    const packageId =
      typeof body.packageId === 'string' && body.packageId.trim() ? body.packageId.trim() : null;
    const checkIn = typeof body.checkIn === 'string' ? body.checkIn.trim() : '';
    const checkOut = typeof body.checkOut === 'string' ? body.checkOut.trim() : '';
    const guests = Number(body.guests);
    const includeTransfer = Boolean(body.includeTransfer);
    const includeInsurance = Boolean(body.includeInsurance);
    const includeChainGuard = body.includeChainGuard !== false;
    const transitCode =
      typeof body.transitCode === 'string' && body.transitCode.trim()
        ? body.transitCode.trim().slice(0, 40)
        : 'Afrosiyob #762';
    const promoCode = typeof body.promoCode === 'string' ? body.promoCode.trim() : null;
    const guestName = typeof body.guestName === 'string' ? body.guestName.trim() : '';
    const guestEmail = typeof body.guestEmail === 'string' ? body.guestEmail.trim() : '';
    const guestPhone = typeof body.guestPhone === 'string' ? body.guestPhone.trim() : '';
    const specialRequests =
      typeof body.specialRequests === 'string' ? body.specialRequests.trim().slice(0, 400) : '';
    const cardNumber = typeof body.cardNumber === 'string' ? body.cardNumber : '';
    const cardExpiry = typeof body.cardExpiry === 'string' ? body.cardExpiry : '';
    const cardCvc = typeof body.cardCvc === 'string' ? body.cardCvc : '';
    const cardHolder = typeof body.cardHolder === 'string' ? body.cardHolder.trim() : '';

    const validation = validateBookingInput({
      hotelId,
      guideAgencyId,
      packageId,
      checkIn,
      checkOut,
      guests,
      guestName,
      guestEmail,
      guestPhone,
      cardNumber,
      cardExpiry,
      cardCvc,
      cardHolder,
    });

    if (!validation.valid) {
      res.status(400).json({ error: 'Ma’lumotlarni tekshiring.', errors: validation.errors });
      return;
    }

    const store = readStore();
    const pkg = packageId ? store.packages.find((p) => p.id === packageId) ?? null : null;
    if (packageId && !pkg) {
      res.status(404).json({ error: 'Tanlangan tur paketi topilmadi.' });
      return;
    }

    const resolvedHotelId = pkg ? pkg.hotelId : hotelId;
    const resolvedGuideId = pkg ? pkg.guideAgencyId : guideAgencyId;

    const hotel = resolvedHotelId ? store.hotels.find((h) => h.id === resolvedHotelId) ?? null : null;
    if (resolvedHotelId && !hotel) {
      res.status(404).json({ error: 'Tanlangan mehmonxona topilmadi.' });
      return;
    }

    const guide = resolvedGuideId
      ? store.guideAgencies.find((g) => g.id === resolvedGuideId) ?? null
      : null;
    if (resolvedGuideId && !guide) {
      res.status(404).json({ error: 'Tanlangan gid agentligi topilmadi.' });
      return;
    }

    const nights = calculateStayNights(checkIn, checkOut);
    const guideDaysRaw = Number(body.guideDays);
    const guideDays = guide
      ? Math.min(nights, Math.max(1, Number.isFinite(guideDaysRaw) ? Math.floor(guideDaysRaw) : nights))
      : 0;

    // Server-side authoritative pricing calculation (never trusts client total)
    const pricing = calculateBookingBreakdown({
      nightlyRateUsd: hotel ? hotel.nightlyRateUsd : 0,
      nights: hotel ? nights : 0,
      guests,
      guideDailyRateUsd: guide ? guide.dailyRateUsd : 0,
      guideDays,
      includeTransfer,
      includeInsurance,
      includeChainGuard,
      promoCode,
      packageOverrideUsd: pkg ? pkg.packagePriceUsd : null,
    });

    const cardDigits = sanitizeCardDigits(cardNumber);
    const last4 = cardDigits.slice(-4);
    const maskedCard = `•••• ${last4}`;
    const paymentBrand = detectPaymentBrand(cardDigits);
    const reference = generateBookingReference();
    const paymentReceiptToken = createPaymentReceiptToken(reference, pricing.totalUsd, maskedCard);

    const resolvedCity: CityName =
      pkg?.city ?? hotel?.city ?? guide?.city ?? 'Samarqand';

    const nowIso = new Date().toISOString();
    const newBooking: BookingRecord = {
      reference,
      createdAt: nowIso,
      city: resolvedCity,
      checkIn,
      checkOut,
      guests,
      transitCode,
      scheduledCheckInTime: '14:00',
      scheduledGuideTime: '16:00',
      delayHours: 0,
      hotelId: hotel ? hotel.id : null,
      hotelName: hotel ? hotel.name : null,
      guideAgencyId: guide ? guide.id : null,
      guideAgencyName: guide ? guide.name : null,
      packageId: pkg ? pkg.id : null,
      packageTitle: pkg ? pkg.title : null,
      includeTransfer,
      includeInsurance,
      includeChainGuard,
      promoCode: pricing.discountAmount > 0 ? 'IPAK10' : null,
      guestName,
      guestEmail,
      guestPhone,
      specialRequests,
      paymentBrand,
      maskedCard,
      paymentReceiptToken,
      pricing,
      hotelConfirmed: Boolean(hotel) && Boolean(pkg),
      guideConfirmed: false,
      autoHealed: false,
      chainEvents: [
        {
          id: `EVT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
          timestamp: nowIso,
          type: 'chain_created',
          title: includeChainGuard
            ? 'Zanjir Himoyasi Pro (Atomic + 15 daq zaxira) faollashtirildi'
            : 'Standart eskrou buyurtmasi rasmiylashtirildi',
          detail: `${transitCode} · ${hotel ? hotel.name : 'Mehmonxona yo‘q'} (14:00) · ${guide ? guide.name : 'Gid yo‘q'} (16:00)`,
          slaMinutes: 0,
          coveredByEscrowUsd: 0,
        },
      ],
      status: 'Eskrou himoyasida',
    };

    store.bookings.unshift(newBooking);
    writeStore(store);

    res.status(201).json({ booking: newBooking });
  });

  app.post('/api/bookings/:reference/confirm-partner', (req, res) => {
    const reference = typeof req.params.reference === 'string' ? req.params.reference.trim().toUpperCase() : '';
    const role = req.body?.role;
    if (role !== 'hotel' && role !== 'guide') {
      res.status(400).json({ error: 'Hamkor roli noto‘g‘ri.' });
      return;
    }

    const store = readStore();
    const booking = store.bookings.find((b) => b.reference.toUpperCase() === reference);
    if (!booking) {
      res.status(404).json({ error: 'Buyurtma topilmadi.' });
      return;
    }
    if (booking.status === 'Bekor qilingan') {
      res.status(400).json({ error: 'Bekor qilingan buyurtmani tasdiqlab bo‘lmaydi.' });
      return;
    }

    if (role === 'hotel' && booking.hotelId) booking.hotelConfirmed = true;
    if (role === 'guide' && booking.guideAgencyId) booking.guideConfirmed = true;

    const needsHotel = Boolean(booking.hotelId);
    const needsGuide = Boolean(booking.guideAgencyId);
    if (
      (!needsHotel || booking.hotelConfirmed) &&
      (!needsGuide || booking.guideConfirmed) &&
      booking.status !== 'Avtomatik tiklangan'
    ) {
      booking.status = 'Tasdiqlangan';
    }

    writeStore(store);
    res.json({ booking });
  });

  app.post('/api/bookings/:reference/simulate-disruption', (req, res) => {
    const reference = typeof req.params.reference === 'string' ? req.params.reference.trim().toUpperCase() : '';
    const type = req.body?.type as DisruptionType;
    const delayHours = Number(req.body?.delayHours ?? 3);

    if (type !== 'transit_delay' && type !== 'guide_unavailable' && type !== 'hotel_overbooked') {
      res.status(400).json({ error: 'Noto‘g‘ri uzilish turi.' });
      return;
    }

    const store = readStore();
    const idx = store.bookings.findIndex((b) => b.reference.toUpperCase() === reference);
    if (idx === -1) {
      res.status(404).json({ error: 'Buyurtma topilmadi.' });
      return;
    }

    try {
      const { updatedBooking, event } = resolveChainDisruption({
        booking: store.bookings[idx],
        type,
        delayHours,
        hotels: store.hotels,
        guideAgencies: store.guideAgencies,
      });
      store.bookings[idx] = updatedBooking;
      writeStore(store);
      res.json({ booking: updatedBooking, event });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Zanjirni tiklashda xatolik yuz berdi.',
      });
    }
  });

  app.post('/api/partners/:type/:id/toggle-standby', (req, res) => {
    const partnerType = req.params.type;
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (partnerType !== 'hotel' && partnerType !== 'guide') {
      res.status(400).json({ error: 'Hamkor turi noto‘g‘ri.' });
      return;
    }

    const store = readStore();
    if (partnerType === 'hotel') {
      const hotel = store.hotels.find((h) => h.id === id);
      if (!hotel) {
        res.status(404).json({ error: 'Mehmonxona topilmadi.' });
        return;
      }
      hotel.standbyReady = hotel.standbyReady === false;
      writeStore(store);
      res.json({ item: hotel });
      return;
    }

    const guide = store.guideAgencies.find((g) => g.id === id);
    if (!guide) {
      res.status(404).json({ error: 'Gid agentligi topilmadi.' });
      return;
    }
    guide.standbyReady = guide.standbyReady === false;
    writeStore(store);
    res.json({ item: guide });
  });

  app.post('/api/bookings/:reference/cancel', (req, res) => {
    const reference = typeof req.params.reference === 'string' ? req.params.reference.trim().toUpperCase() : '';
    const store = readStore();
    const booking = store.bookings.find((b) => b.reference.toUpperCase() === reference);
    if (!booking) {
      res.status(404).json({ error: 'Buyurtma topilmadi.' });
      return;
    }

    booking.status = 'Bekor qilingan';
    writeStore(store);
    res.json({ booking });
  });

  app.post('/api/partners/apply', (req, res) => {
    const body = req.body ?? {};
    const partnerType = body.partnerType === 'guide' ? 'guide' : body.partnerType === 'hotel' ? 'hotel' : null;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const city = typeof body.city === 'string' && VALID_CITIES.includes(body.city as CityName)
      ? (body.city as CityName)
      : null;
    const rateUsd = Number(body.rateUsd);
    const licenseCode = typeof body.licenseCode === 'string' ? body.licenseCode.trim() : '';
    const contactPerson = typeof body.contactPerson === 'string' ? body.contactPerson.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const standbyReady = body.standbyReady !== false;

    const errors: Record<string, string> = {};
    if (!partnerType) errors.partnerType = 'Hamkor turini tanlang.';
    if (name.length < 3) errors.name = 'Tashkilot nomi kamida 3 ta harfdan iborat bo‘lishi kerak.';
    if (!city) errors.city = 'Shaharni tanlang.';
    if (!Number.isFinite(rateUsd) || rateUsd < 20 || rateUsd > 2500) {
      errors.rateUsd = 'Kunlik narx $20 dan $2500 gacha bo‘lishi kerak.';
    }
    if (licenseCode.length < 4) errors.licenseCode = 'Litsenziya raqamini kiriting.';
    if (contactPerson.length < 3) errors.contactPerson = 'Mas’ul shaxs ismini kiriting.';
    if (description.length < 10) errors.description = 'Xizmat tavsifi kamida 10 ta belgidan iborat bo‘lsin.';

    if (Object.keys(errors).length > 0) {
      res.status(400).json({ error: 'Hamkor ma’lumotlarini to‘liq kiriting.', errors });
      return;
    }

    const store = readStore();
    const cityImageMap: Record<CityName, string> = {
      Samarqand: '/src/assets/images/hero_samarkand_hotel_1796195937695.jpg',
      Buxoro: '/src/assets/images/hotel_bukhara_riad_1796195937975.jpg',
      Toshkent: '/src/assets/images/hotel_tashkent_modern_1796195938232.jpg',
      Chimyon: '/src/assets/images/hotel_chimgan_resort_1796195939521.jpg',
      Xiva: '/src/assets/images/package_khiva_sunset_1796195941372.jpg',
    };

    const resolvedCity = city as CityName;
    if (partnerType === 'hotel') {
      const hotel: HotelItem = {
        id: `hotel-${crypto.randomBytes(3).toString('hex')}`,
        name,
        city: resolvedCity,
        district: `${resolvedCity} markazi`,
        stars: 4,
        rating: 4.8,
        reviewCount: 1,
        nightlyRateUsd: Math.round(rateUsd),
        roomType: 'Standard & Deluxe Suite',
        maxGuests: 3,
        breakfastIncluded: true,
        freeCancellationHours: 48,
        amenities: ['Nonushta kiritilgan', '24/7 Qabulxona', 'Bepul Wi-Fi'],
        description,
        imageUrl: cityImageMap[resolvedCity],
        partnerLicense: licenseCode.toUpperCase(),
        verified: true,
        standbyReady,
        standbySlaMinutes: 12,
      };
      store.hotels.unshift(hotel);
      writeStore(store);
      res.status(201).json({ partnerType: 'hotel', item: hotel });
      return;
    }

    const guide: GuideAgencyItem = {
      id: `guide-${crypto.randomBytes(3).toString('hex')}`,
      name,
      city: resolvedCity,
      leadGuide: contactPerson,
      licenseCode: licenseCode.toUpperCase(),
      rating: 4.9,
      completedTours: 12,
      dailyRateUsd: Math.round(rateUsd),
      languages: ['O‘zbek', 'Ingliz', 'Rus'],
      specialties: ['Madaniy ekskursiya', 'Tarixiy obidalar', 'Shaxsiy marshrut'],
      vehicleIncluded: true,
      description,
      imageUrl: '/src/assets/images/guide_silkroad_agency_1796195939512.jpg',
      verified: true,
      standbyReady,
      standbySlaMinutes: 10,
    };
    store.guideAgencies.unshift(guide);
    writeStore(store);
    res.status(201).json({ partnerType: 'guide', item: guide });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Maroqand server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
