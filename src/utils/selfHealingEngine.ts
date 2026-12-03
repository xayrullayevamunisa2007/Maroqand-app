import type {
  BookingRecord,
  ChainEventRecord,
  DisruptionType,
  GuideAgencyItem,
  HotelItem,
} from '../types/tourism.ts';

export function shiftTimeString(hhmm: string, addHours: number): string {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return hhmm;
  const baseHours = Number(match[1]);
  const mins = Number(match[2]);
  const totalMinutes = (baseHours * 60 + mins + Math.round(addHours * 60)) % (24 * 60);
  const normalizedMinutes = totalMinutes < 0 ? totalMinutes + 24 * 60 : totalMinutes;
  const nextHours = String(Math.floor(normalizedMinutes / 60)).padStart(2, '0');
  const nextMins = String(normalizedMinutes % 60).padStart(2, '0');
  return `${nextHours}:${nextMins}`;
}

export function selectStandbyGuide(
  city: string,
  excludedGuideId: string | null,
  guideAgencies: GuideAgencyItem[]
): GuideAgencyItem | null {
  const sameCityStandby = guideAgencies
    .filter((g) => g.city === city && g.id !== excludedGuideId && g.standbyReady !== false)
    .sort((a, b) => b.rating - a.rating || (a.standbySlaMinutes ?? 15) - (b.standbySlaMinutes ?? 15));

  if (sameCityStandby.length > 0) return sameCityStandby[0];

  const anySameCity = guideAgencies
    .filter((g) => g.city === city && g.id !== excludedGuideId)
    .sort((a, b) => b.rating - a.rating);
  return anySameCity[0] ?? null;
}

export function selectStandbyHotel(
  city: string,
  excludedHotelId: string | null,
  hotels: HotelItem[]
): HotelItem | null {
  const sameCityStandby = hotels
    .filter((h) => h.city === city && h.id !== excludedHotelId && h.standbyReady !== false)
    .sort((a, b) => b.stars - a.stars || b.rating - a.rating);

  if (sameCityStandby.length > 0) return sameCityStandby[0];

  const anySameCity = hotels
    .filter((h) => h.city === city && h.id !== excludedHotelId)
    .sort((a, b) => b.rating - a.rating);
  return anySameCity[0] ?? null;
}

export interface DisruptionResolution {
  updatedBooking: BookingRecord;
  event: ChainEventRecord;
}

export function resolveChainDisruption(params: {
  booking: BookingRecord;
  type: DisruptionType;
  hotels: HotelItem[];
  guideAgencies: GuideAgencyItem[];
  delayHours?: number;
  nowIso?: string;
}): DisruptionResolution {
  const { booking, type, hotels, guideAgencies } = params;
  const nowIso = params.nowIso ?? new Date().toISOString();

  if (booking.status === 'Bekor qilingan') {
    throw new Error('Bekor qilingan buyurtma zanjirini tiklab bo‘lmaydi.');
  }
  if (!booking.includeChainGuard) {
    throw new Error('Bu buyurtmada Zanjir Himoyasi Pro yoqilmagan.');
  }

  const nextBooking: BookingRecord = {
    ...booking,
    chainEvents: [...(booking.chainEvents ?? [])],
  };

  if (type === 'transit_delay') {
    const hours = Math.max(1, Math.min(12, Math.round(params.delayHours ?? 3)));
    nextBooking.delayHours = (nextBooking.delayHours ?? 0) + hours;
    nextBooking.scheduledCheckInTime = shiftTimeString(
      nextBooking.scheduledCheckInTime || '14:00',
      hours
    );
    nextBooking.scheduledGuideTime = shiftTimeString(
      nextBooking.scheduledGuideTime || '16:00',
      hours
    );
    nextBooking.autoHealed = true;
    nextBooking.status = 'Avtomatik tiklangan';

    const event: ChainEventRecord = {
      id: `EVT-${Date.now().toString(36).toUpperCase()}`,
      timestamp: nowIso,
      type: 'transit_delay',
      title: `${nextBooking.transitCode || 'Poyezd/Reys'} +${hours} soat kechikishi avtomatik muvofiqlashtirildi`,
      detail: `Mehmonxona check-in vaqti (${nextBooking.scheduledCheckInTime}) va gid uchrashuvi (${nextBooking.scheduledGuideTime}) jarimasiz surildi.`,
      slaMinutes: 2,
      coveredByEscrowUsd: 0,
    };
    nextBooking.chainEvents.unshift(event);
    return { updatedBooking: nextBooking, event };
  }

  if (type === 'guide_unavailable') {
    if (!nextBooking.guideAgencyId) {
      throw new Error('Ushbu buyurtmaga gid agentligi biriktirilmagan.');
    }
    const backupGuide = selectStandbyGuide(
      nextBooking.city,
      nextBooking.guideAgencyId,
      guideAgencies
    );
    if (!backupGuide) {
      throw new Error(`${nextBooking.city} shahrida bo‘sh zaxira gid topilmadi.`);
    }

    const previousGuideName = nextBooking.guideAgencyName ?? 'Asosiy gid';
    const currentGuide = guideAgencies.find((g) => g.id === nextBooking.guideAgencyId);
    const currentDaily = currentGuide?.dailyRateUsd ?? backupGuide.dailyRateUsd;
    const priceDiff = Math.max(
      0,
      (backupGuide.dailyRateUsd - currentDaily) * Math.max(1, nextBooking.pricing.guideDays)
    );

    nextBooking.guideAgencyId = backupGuide.id;
    nextBooking.guideAgencyName = backupGuide.name;
    nextBooking.guideConfirmed = true;
    nextBooking.autoHealed = true;
    nextBooking.status = 'Avtomatik tiklangan';

    const sla = backupGuide.standbySlaMinutes ?? 11;
    const event: ChainEventRecord = {
      id: `EVT-${Date.now().toString(36).toUpperCase()}`,
      timestamp: nowIso,
      type: 'guide_unavailable',
      title: `15 daqiqalik zaxira gid biriktirildi (${backupGuide.name})`,
      detail: `${previousGuideName} o‘rniga ${backupGuide.city} bo‘yicha navbatchi gid (${backupGuide.leadGuide}, reyting ${backupGuide.rating.toFixed(1)}) mijoz uchun $0 qo‘shimcha to‘lovsiz tayinlandi.`,
      slaMinutes: sla,
      coveredByEscrowUsd: priceDiff,
    };
    nextBooking.chainEvents.unshift(event);
    return { updatedBooking: nextBooking, event };
  }

  // hotel_overbooked
  if (!nextBooking.hotelId) {
    throw new Error('Ushbu buyurtmaga mehmonxona biriktirilmagan.');
  }
  const backupHotel = selectStandbyHotel(nextBooking.city, nextBooking.hotelId, hotels);
  if (!backupHotel) {
    throw new Error(`${nextBooking.city} shahrida bo‘sh zaxira mehmonxona topilmadi.`);
  }

  const previousHotelName = nextBooking.hotelName ?? 'Asosiy mehmonxona';
  const currentHotel = hotels.find((h) => h.id === nextBooking.hotelId);
  const currentNightly = currentHotel?.nightlyRateUsd ?? backupHotel.nightlyRateUsd;
  const priceDiff = Math.max(
    0,
    (backupHotel.nightlyRateUsd - currentNightly) * Math.max(1, nextBooking.pricing.nights)
  );

  nextBooking.hotelId = backupHotel.id;
  nextBooking.hotelName = backupHotel.name;
  nextBooking.hotelConfirmed = true;
  nextBooking.autoHealed = true;
  nextBooking.status = 'Avtomatik tiklangan';

  const sla = backupHotel.standbySlaMinutes ?? 14;
  const event: ChainEventRecord = {
    id: `EVT-${Date.now().toString(36).toUpperCase()}`,
    timestamp: nowIso,
    type: 'hotel_overbooked',
    title: `Zaxira mehmonxona zudlik bilan ajratildi (${backupHotel.name})`,
    detail: `${previousHotelName} overbooking sababli ${backupHotel.stars}★ ${backupHotel.name} mehmonxonasiga mijoz uchun $0 qo‘shimcha to‘lovsiz ko‘chirildi.`,
    slaMinutes: sla,
    coveredByEscrowUsd: priceDiff,
  };
  nextBooking.chainEvents.unshift(event);
  return { updatedBooking: nextBooking, event };
}
