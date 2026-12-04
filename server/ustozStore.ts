import fs from 'node:fs';
import path from 'node:path';
import type { AvatarLesson, AvatarTwin } from '../src/types/ustoz.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'ustoz-store.json');

export interface UstozStoreData {
  avatars: AvatarTwin[];
  lessons: AvatarLesson[];
}

export const SEED_AVATARS: AvatarTwin[] = [
  {
    id: 'avatar-alisher',
    name: 'Prof. Alisher Karimov',
    role: 'Algoritmlar va Kompyuter Fanlari',
    voiceName: 'Charon',
    teachingTone: 'Mantiqiy va qat’iy',
    avatarImageUrl: '/src/assets/images/avatar_prof_alisher_1796303551947.jpg',
    bio: '12 yillik universitet tajribasi. Murakkab algoritmlarni vizual stack va qadam-baqadam kod tahlili orqali tushuntiradi.',
    languages: ['O‘zbek', 'Ingliz'],
    filmingSpeedMultiplier: 14,
  },
  {
    id: 'avatar-malika',
    name: 'Dr. Malika Tursunova',
    role: 'Fizika va Biokimyo Simulyatsiyalari',
    voiceName: 'Kore',
    teachingTone: 'Sodda va misollar bilan',
    avatarImageUrl: '/src/assets/images/avatar_dr_malika_1796303551840.jpg',
    bio: 'Amaliy fanlar doktori. Formulalarni hayotiy jarayonlar va grafik egri chiziqlar bilan bog‘lab tushuntiradi.',
    languages: ['O‘zbek', 'Rus'],
    filmingSpeedMultiplier: 12,
  },
  {
    id: 'avatar-timur',
    name: 'Muh. Timur Rahimov',
    role: 'Backend Arxitektura va Xavfsizlik',
    voiceName: 'Puck',
    teachingTone: 'Imtihon va amaliyotga yo‘naltirilgan',
    avatarImageUrl: '/src/assets/images/avatar_eng_timur_1796303553680.jpg',
    bio: 'Katta tizimlar me’mori. Real ishlab chiqarish kodlari, API xavfsizligi va masshtablash bo‘yicha mentor.',
    languages: ['O‘zbek', 'Ingliz'],
    filmingSpeedMultiplier: 15,
  },
];

export const SEED_LESSONS: AvatarLesson[] = [
  {
    id: 'lesson-recursion-stack',
    title: 'Rekursiya va Call Stack: O(n) dan O(log n) gacha',
    subject: 'Algoritmlar va Dasturlash',
    level: 'Pro / Universitet',
    avatarId: 'avatar-alisher',
    teachingTone: 'Mantiqiy va qat’iy',
    version: 2,
    traditionalFilmingMinutes: 153,
    aiGenerationSeconds: 42,
    sourceNotes:
      '1. Rekursiya bazaviy sharti (Base Case) va Call Stack xotirasi.\n2. Binary Search yordamida qidiruvni O(log n) ga tushirish.\n3. Master Teoremasi T(n) = T(n/2) + O(1) tahlili.',
    createdAt: '2026-12-01T09:00:00Z',
    updatedAt: '2026-12-02T11:30:00Z',
    steps: [
      {
        id: 'step-rec-1',
        index: 0,
        title: '1. Call Stack qanday ishlaydi va Base Case nega shart?',
        durationSeconds: 32,
        spokenScript:
          'Assalomu alaykum! Bugun interaktiv kod doskasi orqali rekursiyaning yuragi — Call Stack mexanizmini ko‘ramiz. Har safar funksiya o‘zini chaqirganda, protsessor xotirada yangi kadr ochadi. Agar to‘xtash sharti, ya’ni Base Case bo‘lmasa, stek to‘lib dastur qulaydi.',
        whiteboardType: 'diagram',
        whiteboardTitle: 'Call Stack xotira kadrlari (LIFO)',
        formulaExpression: 'factorial(3) → 3 * factorial(2) → 2 * factorial(1) [BASE CASE = 1]',
        whiteboardLines: [
          'Kadr #3: factorial(1) -> return 1 (To‘xtash nuqtasi)',
          'Kadr #2: factorial(2) -> 2 * 1 = 2 ni qaytaradi',
          'Kadr #1: factorial(3) -> 3 * 2 = 6 ni qaytaradi',
          'Xotira sarfi: O(n) chuqurlikdagi stek kadri',
        ],
        checkpointQuestion: {
          question: 'Rekursiv funksiyada Base Case (to‘xtash sharti) yozilmasa nima sodir bo‘ladi?',
          options: [
            'Funksiya 0 qiymat qaytaradi',
            'Stack Overflow xatosi bilan xotira to‘lib qoladi',
            'Algoritm tezligi O(1) ga tushadi',
          ],
          correctIndex: 1,
          explanation:
            'To‘xtash shartisiz har bir chaqiruv Call Stack da yangi kadr ochaveradi va xotira chegarasidan chiqadi.',
        },
        hotspotQuestionCount: 4,
      },
      {
        id: 'step-rec-2',
        index: 1,
        title: '2. Divide & Conquer: Binary Search kodi',
        durationSeconds: 38,
        spokenScript:
          'Endi oddiy chiziqli qidiruvni yarimga bo‘lish usuliga aylantiramiz. Tartiblangan massivda o‘rta elementni tekshiramiz. Agar qidirilayotgan qiymat kichik bo‘lsa, o‘ng yarmini butunlay tashlab yuboramiz. Bu har qadamda muammoni ikki barobar qisqartiradi.',
        whiteboardType: 'code',
        whiteboardTitle: 'TypeScript: Rekursiv Binary Search',
        whiteboardLines: [
          'function binarySearch(',
          '  arr: number[], target: number, l = 0, r = arr.length - 1',
          '): number {',
          '  if (l > r) return -1; // Base case: element topilmadi',
          '  const mid = Math.floor((l + r) / 2);',
          '  if (arr[mid] === target) return mid;',
          '  return arr[mid] > target',
          '    ? binarySearch(arr, target, l, mid - 1)',
          '    : binarySearch(arr, target, mid + 1, r);',
          '}',
        ],
        checkpointQuestion: {
          question: '1,000,000 ta elementli tartiblangan massivda Binary Search ko‘pi bilan nechta qadam tashlaydi?',
          options: ['Taxminan 20 ta qadam', '500,000 ta qadam', '1,000 ta qadam'],
          correctIndex: 0,
          explanation: 'log₂(1,000,000) ≈ 20. Har qadamda qidiruv maydoni ikki barobar kamayadi.',
        },
        hotspotQuestionCount: 2,
      },
      {
        id: 'step-rec-3',
        index: 2,
        title: '3. Matematik isbot va murakkablik taqqoslashi',
        durationSeconds: 34,
        spokenScript:
          'Keling buni matematik formula bilan mustahkamlaymiz. Har qadamda bitta taqqoslash bajaramiz va qidiruv hajmini ikkiga bo‘lamiz. Demak rekurrent tenglama T(n) teng T(n/2) qo‘shuv O(1). Natijada umumiy vaqt murakkabligi O(log n) bo‘ladi.',
        whiteboardType: 'formula',
        whiteboardTitle: 'Vaqt murakkabligi isboti',
        formulaExpression: 'T(n) = T(n / 2) + O(1)  ⟹  O(log₂ n)',
        whiteboardLines: [
          'Chiziqli qidiruv O(n): 1,000,000 ta tekshiruv',
          'Binary Search O(log n): bor-yo‘g‘i ~20 ta tekshiruv',
          'Tezlik ustunligi: 50,000 barobar tezroq natija',
        ],
        hotspotQuestionCount: 1,
      },
    ],
    handRaises: [
      {
        id: 'hr-seed-1',
        lessonId: 'lesson-recursion-stack',
        stepId: 'step-rec-1',
        stepTitle: '1. Call Stack qanday ishlaydi va Base Case nega shart?',
        studentName: 'Madina A.',
        question: 'Agar massivda faqat 1 ta element bo‘lsa Base Case qanday ishlaydi?',
        avatarAnswer:
          'Juda o‘rinli savol! Bitta element qolganda l va r indekslari teng bo‘ladi (l === r). Shunda mid ham o‘sha indeksga tushadi: agar arr[mid] === target bo‘lsa indeks qaytadi, aks holda keyingi chaqiruvda l > r bo‘lib Base Case -1 qaytaradi.',
        whiteboardSnippet: 'l = 0, r = 0 → mid = 0 → tekshiruvdan so‘ng l > r bo‘lib to‘xtaydi.',
        createdAt: '2026-12-02T14:20:00Z',
      },
    ],
  },
  {
    id: 'lesson-bohr-effect',
    title: 'Bor effekti: Kislorodning to‘qimalarga uzatilish fizikasi',
    subject: 'Biokimyo va Fizika',
    level: 'O‘rta',
    avatarId: 'avatar-malika',
    teachingTone: 'Sodda va misollar bilan',
    version: 1,
    traditionalFilmingMinutes: 121,
    aiGenerationSeconds: 36,
    sourceNotes:
      '1. Tinch holatda gemoglobinning kislorodni ushlab turishi.\n2. Yugurish paytida CO2 va H+ ortishi natijasida pH pasayishi.\n3. Dissotsiatsiya egri chizig‘ining o‘ngga siljishi.',
    createdAt: '2026-12-01T14:00:00Z',
    updatedAt: '2026-12-01T14:00:00Z',
    steps: [
      {
        id: 'step-bohr-1',
        index: 0,
        title: '1. Tinch holat va Gemoglobin muvozanati',
        durationSeconds: 30,
        spokenScript:
          'Assalomu alaykum! Tasavvur qiling, qondagi gemoglobin — kislorod tashiydigan aqlli kuryer. O‘pkada pH 7.4 bo‘lganda u kislorodni mahkam ushlaydi. Lekin ishlayotgan mushaklarga yetib borganda muhit kislotalashadi.',
        whiteboardType: 'formula',
        whiteboardTitle: 'Kimyoviy muvozanat tenglamasi',
        formulaExpression: 'Hb(O₂)₄ + H⁺  ⇌  HbH⁺ + 4O₂',
        whiteboardLines: [
          'O‘pka (pH 7.4, past CO₂): Gemoglobin O₂ ni bog‘laydi',
          'Mushak (pH 7.2, yuqori CO₂): H⁺ ionlari Hb shaklini o‘zgartiradi',
          'Natija: Kislorod aynan kerakli hujayraga bo‘shatiladi',
        ],
        checkpointQuestion: {
          question: 'Jismoniy mashq paytida CO₂ ko‘payishi qon pH ko‘rsatkichiga qanday ta’sir qiladi?',
          options: [
            'pH pasayadi (muhit kislotalashadi) va O₂ ko‘proq ajraladi',
            'pH ko‘tariladi va kislorod umuman ajralmaydi',
            'Hech qanday o‘zgarish bo‘lmaydi',
          ],
          correctIndex: 0,
          explanation:
            'CO₂ suv bilan karbonat kislota hosil qilib H⁺ ionlarini ko‘paytiradi, bu esa gemoglobindan kislorodni tezroq ajratadi.',
        },
        hotspotQuestionCount: 3,
      },
      {
        id: 'step-bohr-2',
        index: 1,
        title: '2. Egri chiziqning o‘ngga siljishi (Sprint rejimi)',
        durationSeconds: 32,
        spokenScript:
          'Grafikda dissotsiatsiya egri chizig‘i o‘ngga siljishi gemoglobinning kislorodga moyilligi pasayganini anglatadi. Bu yomon emas — aksincha, yugurayotgan mushaklar bir xil bosimda ko‘proq kislorod oladi.',
        whiteboardType: 'comparison',
        whiteboardTitle: 'Tinch holat vs Sprint taqqoslashi',
        whiteboardLines: [
          'Tinch holat: pH 7.4 · tana harorati 37°C · P₅₀ = 26 mmHg',
          'Sprint holati: pH 7.2 · tana harorati 39°C · P₅₀ = 34 mmHg',
          'Amaliy foyda: To‘qimalarga kislorod uzatish +35% ga oshadi',
        ],
        hotspotQuestionCount: 1,
      },
    ],
    handRaises: [],
  },
  {
    id: 'lesson-api-security',
    title: 'Backend API Xavfsizligi: Server-Side Tekshiruv va Rate Limit',
    subject: 'Dasturiy Injiniring',
    level: 'Pro / Universitet',
    avatarId: 'avatar-timur',
    teachingTone: 'Imtihon va amaliyotga yo‘naltirilgan',
    version: 1,
    traditionalFilmingMinutes: 121,
    aiGenerationSeconds: 35,
    sourceNotes:
      '1. Nega narx va ruxsatlar hech qachon frontenddan olinmasligi kerak.\n2. Parametrli so‘rovlar va Path Traversal himoyasi.',
    createdAt: '2026-12-02T08:00:00Z',
    updatedAt: '2026-12-02T08:00:00Z',
    steps: [
      {
        id: 'step-sec-1',
        index: 0,
        title: '1. Server-Authoritative tekshiruv printsipi',
        durationSeconds: 30,
        spokenScript:
          'Salom muhandislar! Ko‘pchilik dasturchilar narx yoki chegirmalarni brauzerdan serverga yuboradi. Hujumchi esa bitta DevTools orqali summani $1 ga tushirib qo‘yishi mumkin. Shuning uchun barcha yakuniy hisob-kitoblar faqat serverda bajarilishi shart.',
        whiteboardType: 'code',
        whiteboardTitle: 'Express: Xavfsiz narx hisoblash',
        whiteboardLines: [
          '// XATO: const { totalPrice } = req.body;',
          '// TO‘G‘RI: Faqat ID larni oling va bazadan hisoblang',
          'const course = db.findCourseById(req.body.courseId);',
          'if (!course) return res.status(404).json({ error: "Topilmadi" });',
          'const authoritativeTotal = calculatePrice(course.price, promo);',
        ],
        checkpointQuestion: {
          question: 'Nega to‘lov summasi faqat backend serverda hisoblanishi kerak?',
          options: [
            'Frontend kod tezroq ishlashi uchun',
            'Brauzerdan keladigan HTTP so‘rovlarni foydalanuvchi o‘zgartira oladi',
            'CSS stillari buzilmasligi uchun',
          ],
          correctIndex: 1,
          explanation:
            'Klient tomondagi har qanday JSON qiymatni curl yoki brauzer konsoli orqali soxtalashtirish mumkin.',
        },
        hotspotQuestionCount: 2,
      },
      {
        id: 'step-sec-2',
        index: 1,
        title: '2. Fayl yo‘llarini (Path Traversal) cheklash',
        durationSeconds: 28,
        spokenScript:
          'Agar serverda foydalanuvchi nomi bilan fayl ochilsa, albatta path.resolve va ruxsat etilgan papka chegarasini tekshiring. Aks holda ikki nuqta orqali tizim fayllariga kirish mumkin.',
        whiteboardType: 'diagram',
        whiteboardTitle: 'Xavfsiz fayl o‘qish konveyeri',
        formulaExpression: 'Input → path.resolve(BASE, file) → startsWith(BASE + sep) → Read',
        whiteboardLines: [
          '1-bosqich: Kiruvchi fayl nomini tozalash',
          '2-bosqich: path.resolve bilan to‘liq manzilni olish',
          '3-bosqich: baseDir + path.sep bilan boshlanishini tekshirish',
        ],
        hotspotQuestionCount: 0,
      },
    ],
    handRaises: [],
  },
];

function ensureStoreDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readUstozStore(): UstozStoreData {
  ensureStoreDirectory();
  if (!fs.existsSync(STORE_PATH)) {
    const initial: UstozStoreData = {
      avatars: SEED_AVATARS,
      lessons: SEED_LESSONS,
    };
    writeUstozStore(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<UstozStoreData>;
    return {
      avatars: Array.isArray(parsed.avatars) && parsed.avatars.length > 0 ? parsed.avatars : SEED_AVATARS,
      lessons: Array.isArray(parsed.lessons) && parsed.lessons.length > 0 ? parsed.lessons : SEED_LESSONS,
    };
  } catch {
    const fallback: UstozStoreData = {
      avatars: SEED_AVATARS,
      lessons: SEED_LESSONS,
    };
    writeUstozStore(fallback);
    return fallback;
  }
}

export function writeUstozStore(data: UstozStoreData): void {
  ensureStoreDirectory();
  const resolved = path.resolve(STORE_PATH);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Store path escapes data directory');
  }
  const tmpPath = `${resolved}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, resolved);
}
