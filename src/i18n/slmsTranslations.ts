import type {
  AssignmentStatus,
  AttendanceStatus,
  ClubCategory,
  DayOfWeekUz,
  ExtracurricularFormat,
  LessonSessionType,
  SlmsNavSection,
  SocialActivityTierKey,
  SocialEventCategory,
} from '../types/slms';

export type SlmsLang = 'uz' | 'en' | 'ru';

export const LANG_LABELS: Record<SlmsLang, string> = {
  uz: 'UZ',
  en: 'EN',
  ru: 'RU',
};

export interface SlmsUiText {
  brandName: string;
  brandSub: string;
  domainLabel: string;
  supportLine: string;
  supportEmail: string;
  copyright: string;
  login: {
    eyebrow: string;
    heroTitle: string;
    heroDesc: string;
    heroTags: string[];
    heading: string;
    subheading: string;
    tabId: string;
    tabHemis: string;
    studentIdLabel: string;
    studentIdPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    hemisIdLabel: string;
    hemisIdPlaceholder: string;
    hemisHint: string;
    submitId: string;
    submitHemis: string;
    orDivider: string;
    demoButton: string;
    errGeneric: string;
    errNetwork: string;
  };
  nav: Record<SlmsNavSection, string>;
  sidebar: {
    logout: string;
    openMenu: string;
    closeMenu: string;
  };
  header: {
    faculty: string;
    semesterLabel: string;
  };
  dashboard: {
    welcomePrefix: string;
    studentMeta: string;
    programPrefix: string;
    groupLabel: string;
    goCourses: string;
    goSchedule: string;
    kpiGpa: string;
    kpiGpaSub: (pct: number) => string;
    kpiCredits: string;
    kpiCreditsUnit: string;
    kpiCreditsSub: string;
    kpiAttendance: string;
    kpiAttendanceSub: (att: number, tot: number) => string;
    kpiAssignments: string;
    kpiCountSuffix: string;
    kpiAssignmentsDue: string;
    kpiAssignmentsDone: string;
    currentCourses: string;
    viewAll: string;
    creditsUnit: string;
    modulesProgress: (done: number, total: number, pct: number) => string;
    openModules: string;
    schedulePreview: string;
    fullSchedule: string;
    colDayTime: string;
    colSubject: string;
    colType: string;
    colRoom: string;
    upcomingAssignments: string;
    allSubmittedMsg: string;
    maxScorePrefix: string;
    uploadAssignment: string;
    announcementsTitle: string;
    socialCardTitle: string;
    socialScoreLabel: string;
    socialOpenBtn: string;
    socialSummaryCounts: (events: number, electives: number, clubs: number) => string;
  };
  courses: {
    sidebarTitle: (count: number) => string;
    creditsLabel: string;
    semesterSuffix: string;
    masteryLabel: string;
    weekSuffix: string;
    minutesShort: string;
    statusDone: string;
    statusActive: string;
    btnDone: string;
    btnMarkDone: string;
    keyConcepts: string;
    lectureSummaryTitle: (name: string) => string;
    quizTitle: string;
    quizCorrectPrefix: string;
    quizNotePrefix: string;
  };
  schedule: {
    title: string;
    subtitle: string;
    allDays: string;
    sessionsCount: (n: number) => string;
    noClasses: string;
    pairSuffix: string;
    roomLabel: string;
  };
  assignments: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    emptyTitle: string;
    emptySub: string;
    duePrefix: string;
    submittedAtPrefix: string;
    filePrefix: string;
    feedbackPrefix: string;
    scoreLabel: string;
    maxShort: string;
    btnUpdate: string;
    btnSubmit: string;
    modalMaxScore: (s: number) => string;
    closeModal: string;
    descLabel: string;
    descPlaceholder: string;
    urlLabel: string;
    urlPlaceholder: string;
    fileLabel: string;
    selectedFilePrefix: string;
    cancel: string;
    saving: string;
    send: string;
  };
  grades: {
    title: string;
    subtitle: string;
    semAll: string;
    sem2: string;
    sem1: string;
    gpaLabel: string;
    creditsEarned: string;
    avgPercent: string;
    colCourse: string;
    colCredits: string;
    colCurrent: string;
    colMidterm: string;
    colFinal: string;
    colTotal: string;
    colGrade: string;
    semSuffix: string;
  };
  attendance: {
    title: string;
    subtitle: string;
    overall: string;
    attendedHours: string;
    excusedHours: string;
    unexcusedHours: string;
    hoursUnit: string;
    shortPresent: string;
    shortExcused: string;
    shortAbsent: string;
    thresholdWarning: string;
    colDate: string;
    colCourse: string;
    colTopicType: string;
    colHours: string;
    colStatus: string;
  };
  curriculum: {
    title: string;
    subtitle: string;
    totalLoad: string;
    modulesUnit: string;
    resourcesCount: (n: number) => string;
    resourcesLabel: string;
    openMaterials: string;
  };
  activity: {
    title: string;
    subtitle: string;
    overallIndexLabel: string;
    rubricNote: string;
    totalHoursLabel: string;
    hoursUnit: string;
    pointsUnit: string;
    eventsPtsLabel: string;
    electivesPtsLabel: string;
    clubsPtsLabel: string;
    tiers: Record<SocialActivityTierKey, string>;
    tabs: {
      all: string;
      events: string;
      electives: string;
      clubs: string;
    };
    searchPlaceholder: string;
    emptyTitle: string;
    emptySub: string;
    eventsSectionTitle: string;
    eventsSectionSub: string;
    electivesSectionTitle: string;
    electivesSectionSub: string;
    clubsSectionTitle: string;
    clubsSectionSub: string;
    statusAttended: string;
    statusRegistered: string;
    statusOpen: string;
    btnRegisterEvent: string;
    btnCancelEvent: string;
    btnConfirmAttendance: string;
    btnRevokeAttendance: string;
    weeklyHoursLabel: (h: number) => string;
    lessonsProgress: (done: number, total: number) => string;
    statusEnrolled: string;
    statusAvailable: string;
    btnEnrollCourse: string;
    btnLeaveCourse: string;
    btnCompleteLesson: string;
    btnCompletedAll: string;
    membersCount: (n: number) => string;
    leadLabel: string;
    statusMember: string;
    statusNotMember: string;
    btnJoinClub: string;
    btnLeaveClub: string;
    eventCategories: Record<SocialEventCategory, string>;
    electiveFormats: Record<ExtracurricularFormat, string>;
    clubCategories: Record<ClubCategory, string>;
  };
  days: Record<DayOfWeekUz, string>;
  lessonTypes: Record<LessonSessionType, string>;
  assignmentStatuses: Record<AssignmentStatus, string>;
  attendanceStatuses: Record<AttendanceStatus, string>;
  loading: string;
  retry: string;
}

export const SLMS_TEXT: Record<SlmsLang, SlmsUiText> = {
  uz: {
    brandName: 'UniCore',
    brandSub: 'Smart LMS · Hackathon MVP',
    domainLabel: 'unicore.edu',
    supportLine: 'Texnik yordam: +998 (71) 200-45-00',
    supportEmail: 'support@unicore.edu',
    copyright: '© 2026 UniCore · Smart University LMS',
    login: {
      eyebrow: 'Zamonaviy universitetlar uchun yagona ta’lim platformasi',
      heroTitle: 'Talabalar uchun yagona elektron o‘quv va reyting tizimi',
      heroDesc:
        'O‘quv rejadagi fanlar, laboratoriya topshiriqlari, dars jadvali, joriy va yakuniy nazorat ballari hamda elektron davomatni bitta kabinetdan boshqaring.',
      heroTags: [
        'Kredit-modul tizimi',
        '3 tilda interfeys (UZ / EN / RU)',
        'HEMIS / SSO integratsiya',
        'Real vaqt reytingi',
      ],
      heading: 'Tizimga kirish',
      subheading: 'Talaba ID raqami yoki HEMIS profili orqali shaxsiy kabinetga kiring.',
      tabId: 'Talaba ID va Parol',
      tabHemis: 'HEMIS orqali kirish',
      studentIdLabel: 'Talaba ID',
      studentIdPlaceholder: 'Masalan: UNI-2026-0418',
      passwordLabel: 'Parol',
      passwordPlaceholder: 'Parolingizni kiriting',
      hemisIdLabel: 'HEMIS Talaba ID',
      hemisIdPlaceholder: 'Masalan: 394241100418',
      hemisHint: 'Yagona ta’lim tizimi bilan sinxronlangan talaba ID raqami orqali kirish.',
      submitId: 'Tizimga kirish',
      submitHemis: 'HEMIS orqali tasdiqlash',
      orDivider: 'yoki',
      demoButton: 'Demo talaba kabinetiga kirish',
      errGeneric: 'Tizimga kirishda xatolik yuz berdi.',
      errNetwork: 'Server bilan ulanishda xatolik. Qayta urinib ko‘ring.',
    },
    nav: {
      dashboard: 'Bosh sahifa',
      courses: 'Mening fanlarim',
      schedule: 'Dars jadvali',
      assignments: 'Topshiriqlar',
      grades: 'Baholar va GPA',
      attendance: 'Davomat',
      activity: 'Ijtimoiy faollik',
      curriculum: 'O‘quv reja',
    },
    sidebar: {
      logout: 'Kabinetdan chiqish',
      openMenu: 'Navigatsiya menyusini ochish',
      closeMenu: 'Menyuni yopish',
    },
    header: {
      faculty: 'Muhandislik fakulteti',
      semesterLabel: '2025–2026 · 2-semestr',
    },
    dashboard: {
      welcomePrefix: 'Xush kelibsiz,',
      studentMeta: 'Muhandislik fakulteti · 2-kurs · Kunduzgi',
      programPrefix: 'Yo‘nalish: Dasturiy injiniring va tizim xavfsizligi',
      groupLabel: 'Guruh',
      goCourses: 'Fanlarga o‘tish',
      goSchedule: 'Dars jadvali',
      kpiGpa: 'Umumiy GPA',
      kpiGpaSub: (pct) => `2-semestr o‘rtacha: ${pct}%`,
      kpiCredits: 'Jami kreditlar',
      kpiCreditsUnit: 'kredit',
      kpiCreditsSub: 'Barcha fanlar bo‘yicha qarzdorlik yo‘q',
      kpiAttendance: 'Elektron davomat',
      kpiAttendanceSub: (att, tot) => `${att} / ${tot} soat qatnashildi`,
      kpiAssignments: 'Faol topshiriqlar',
      kpiCountSuffix: 'ta',
      kpiAssignmentsDue: 'Topshirish muddati yaqinlashmoqda',
      kpiAssignmentsDone: 'Barcha joriy vazifalar topshirilgan',
      currentCourses: 'Joriy semestr fanlari',
      viewAll: 'Barchasi',
      creditsUnit: 'kredit',
      modulesProgress: (done, total, pct) => `${done}/${total} modul (${pct}%)`,
      openModules: 'Modullarni ochish',
      schedulePreview: 'Haftalik dars jadvalidan lavha',
      fullSchedule: 'To‘liq jadval',
      colDayTime: 'Kun / Vaqt',
      colSubject: 'Fan',
      colType: 'Turi',
      colRoom: 'Xona',
      upcomingAssignments: 'Yaqin muddatli topshiriqlar',
      allSubmittedMsg:
        'Barcha joriy topshiriqlar topshirilgan. Yangi vazifalar qo‘shilganda bu yerda ko‘rinadi.',
      maxScorePrefix: 'Maks',
      uploadAssignment: 'Topshiriqni yuklash',
      announcementsTitle: 'Universitet e’lonlari',
      socialCardTitle: 'Ijtimoiy faollik reytingi',
      socialScoreLabel: 'Faollik indeksi',
      socialOpenBtn: 'Batafsil',
      socialSummaryCounts: (ev, el, cl) => `${ev} tadbir · ${el} qo‘shimcha fan · ${cl} klub`,
    },
    courses: {
      sidebarTitle: (count) => `O‘quv rejadagi fanlar (${count})`,
      creditsLabel: 'kredit',
      semesterSuffix: '-semestr',
      masteryLabel: 'O‘zlashtirish holati:',
      weekSuffix: '-hafta',
      minutesShort: 'daq',
      statusDone: 'O‘zlashtirildi',
      statusActive: 'O‘rganilmoqda',
      btnDone: 'Tugatilgan',
      btnMarkDone: 'O‘zlashtirildi deb belgilash',
      keyConcepts: 'Asosiy tushunchalar:',
      lectureSummaryTitle: (name) => `Ma’ruza konspekti: ${name}`,
      quizTitle: 'Mavzuni mustahkamlash testi',
      quizCorrectPrefix: 'To‘g‘ri javob! ',
      quizNotePrefix: 'Izoh: ',
    },
    schedule: {
      title: 'Haftalik dars jadvali',
      subtitle: 'SE-204 guruhi · 2025–2026 o‘quv yili · 2-semestr (Kunduzgi)',
      allDays: 'Barcha kunlar',
      sessionsCount: (n) => `${n} ta mashg‘ulot`,
      noClasses: 'Bu kunda rejalashtirilgan auditoriya darslari yo‘q.',
      pairSuffix: '-juftlik',
      roomLabel: 'Xona:',
    },
    assignments: {
      title: 'Topshiriqlar va Laboratoriya ishlari',
      subtitle: 'Vazifalarni muddatidan kechiktirmasdan GitHub havolasi yoki hisobot fayli bilan yuklang.',
      searchPlaceholder: 'Fan yoki topshiriq bo‘yicha qidirish...',
      filterAll: 'Barchasi',
      emptyTitle: 'Tanlangan filtr bo‘yicha topshiriq topilmadi',
      emptySub: 'Qidiruv so‘rovini tozalang yoki barcha holatlarni tanlang.',
      duePrefix: 'Muddat:',
      submittedAtPrefix: 'Topshirilgan vaqti:',
      filePrefix: 'Fayl:',
      feedbackPrefix: 'O‘qituvchi izohi:',
      scoreLabel: 'Ball',
      maxShort: 'Maks:',
      btnUpdate: 'Yechimni yangilash',
      btnSubmit: 'Topshirish',
      modalMaxScore: (s) => `Maksimal: ${s} ball`,
      closeModal: 'Oynani yopish',
      descLabel: 'Yechim tavsifi yoki qisqa hisobot',
      descPlaceholder: 'Bajarilgan ish haqida qisqacha izoh yozing...',
      urlLabel: 'GitHub / Loyiha havolasi (ixtiyoriy)',
      urlPlaceholder: 'https://github.com/talaba/lab-ish',
      fileLabel: 'Hisobot fayli biriktirish (ixtiyoriy)',
      selectedFilePrefix: 'Tanlangan fayl:',
      cancel: 'Bekor qilish',
      saving: 'Yuklanmoqda...',
      send: 'Yechimni yuborish',
    },
    grades: {
      title: 'Baholar va Reyting daftarchasi',
      subtitle: '100 ballik kredit-modul baholash tizimi (Joriy 30 · Oraliq 30 · Yakuniy 40)',
      semAll: 'Barcha semestrlar',
      sem2: '2-semestr (Joriy)',
      sem1: '1-semestr',
      gpaLabel: 'Kredit-o‘rtacha GPA',
      creditsEarned: 'O‘zlashtirilgan kreditlar',
      avgPercent: 'O‘rtacha foiz natijasi',
      colCourse: 'Fan kodi va nomi',
      colCredits: 'Kredit',
      colCurrent: 'Joriy (30)',
      colMidterm: 'Oraliq (30)',
      colFinal: 'Yakuniy (40)',
      colTotal: 'Jami (100)',
      colGrade: 'Baho',
      semSuffix: '-semestr',
    },
    attendance: {
      title: 'Elektron davomat jurnali',
      subtitle:
        'Fanlar kesimida darslarda qatnashish ko‘rsatkichi va qoldirilgan soatlar hisoboti (25% chegara nazorati).',
      overall: 'Umumiy davomat',
      attendedHours: 'Qatnashgan soat',
      excusedHours: 'Sababli qoldirilgan',
      unexcusedHours: 'Sababsiz qoldirilgan',
      hoursUnit: 'soat',
      shortPresent: 'Qatnashdi',
      shortExcused: 'Sababli',
      shortAbsent: 'Sababsiz',
      thresholdWarning: '25% chegara ogohlantirishi',
      colDate: 'Sana',
      colCourse: 'Fan',
      colTopicType: 'Mavzu va turi',
      colHours: 'Soat',
      colStatus: 'Holat',
    },
    curriculum: {
      title: 'O‘quv reja va Elektron kutubxona',
      subtitle: 'Dasturiy injiniring va tizim xavfsizligi · 2-semestr o‘quv dasturi',
      totalLoad: 'Jami yuklama',
      modulesUnit: 'modul',
      resourcesCount: (n) => `${n} ta resurs fayli`,
      resourcesLabel: 'Resurslar:',
      openMaterials: 'Materiallarni ochish',
    },
    activity: {
      title: 'Ijtimoiy faollik, tadbirlar va klublar',
      subtitle:
        'Universitet tadbirlari, darsdan tashqari qo‘shimcha fanlar va talaba klublari orqali ijtimoiy faollik indeksini baholash tizimi.',
      overallIndexLabel: 'Ijtimoiy faollik bahosi',
      rubricNote: '100 ballik mezon (Tadbirlar 45 · Qo‘shimcha fanlar 30 · Klublar 25)',
      totalHoursLabel: 'Jami faollik vaqti',
      hoursUnit: 'soat',
      pointsUnit: 'ball',
      eventsPtsLabel: 'Tadbirlar',
      electivesPtsLabel: 'Qo‘shimcha fanlar',
      clubsPtsLabel: 'Talaba klublari',
      tiers: {
        starter: 'Boshlang‘ich',
        moderate: 'O‘rtacha faol',
        active: 'Faol talaba',
        exemplary: 'Namunali yetakchi',
      },
      tabs: {
        all: 'Barchasi',
        events: 'Tadbirlar',
        electives: 'Qo‘shimcha fanlar',
        clubs: 'Klublar ro‘yxati',
      },
      searchPlaceholder: 'Tadbir, fan yoki klub nomi bo‘yicha qidirish...',
      emptyTitle: 'So‘rovingiz bo‘yicha natija topilmadi',
      emptySub: 'Qidiruv matnini o‘zgartiring yoki boshqa bo‘limni tanlang.',
      eventsSectionTitle: 'Universitet tadbirlari va xakatonlar',
      eventsSectionSub: 'Ro‘yxatdan o‘ting va ishtirokni tasdiqlab faollik ballarini to‘plang.',
      electivesSectionTitle: 'Darsdan tashqari o‘qish uchun fanlar',
      electivesSectionSub: 'Asosiy o‘quv rejasidan tashqari qo‘shimcha kurs va amaliyotlar.',
      clubsSectionTitle: 'Talabalar klublari ro‘yxati',
      clubsSectionSub: 'Qiziqishingizga mos hamjamiyatga qo‘shiling va jamoaviy loyihalarda qatnashing.',
      statusAttended: 'Ishtirok tasdiqlangan',
      statusRegistered: 'Ro‘yxatdan o‘tilgan',
      statusOpen: 'Qabul ochiq',
      btnRegisterEvent: 'Ro‘yxatdan o‘tish',
      btnCancelEvent: 'Bekor qilish',
      btnConfirmAttendance: 'Qatnashdim (+ball)',
      btnRevokeAttendance: 'Tasdiqni yechish',
      weeklyHoursLabel: (h) => `Haftasiga ${h} soat`,
      lessonsProgress: (done, total) => `${done} / ${total} mashg‘ulot`,
      statusEnrolled: 'Yozilgan',
      statusAvailable: 'Yozilish ochiq',
      btnEnrollCourse: 'Kursga yozilish',
      btnLeaveCourse: 'Chiqish',
      btnCompleteLesson: '+1 mashg‘ulotni tugatish',
      btnCompletedAll: 'To‘liq yakunlandi',
      membersCount: (n) => `${n} a’zo`,
      leadLabel: 'Koordinator:',
      statusMember: 'Klub a’zosi',
      statusNotMember: 'A’zo emas',
      btnJoinClub: 'Klubga qo‘shilish',
      btnLeaveClub: 'Klubdan chiqish',
      eventCategories: {
        Xakaton: 'Xakaton',
        Konferensiya: 'Konferensiya',
        Volontyorlik: 'Volontyorlik',
        Sport: 'Sport',
        Seminar: 'Seminar',
      },
      electiveFormats: {
        Online: 'Onlayn',
        Campus: 'Kampusda',
        Hybrid: 'Gibrid',
      },
      clubCategories: {
        Texnologiya: 'Texnologiya',
        'Ilm-fan': 'Ilm-fan',
        Madaniyat: 'Madaniyat va volontyorlik',
        Sport: 'Sport',
        Debat: 'Debat',
      },
    },
    days: {
      Dushanba: 'Dushanba',
      Seshanba: 'Seshanba',
      Chorshanba: 'Chorshanba',
      Payshanba: 'Payshanba',
      Juma: 'Juma',
      Shanba: 'Shanba',
    },
    lessonTypes: {
      'Ma’ruza': 'Ma’ruza',
      Amaliy: 'Amaliy',
      Laboratoriya: 'Laboratoriya',
    },
    assignmentStatuses: {
      Kutilmoqda: 'Kutilmoqda',
      Topshirilgan: 'Topshirilgan',
      Baholangan: 'Baholangan',
      'Muddati o‘tgan': 'Muddati o‘tgan',
    },
    attendanceStatuses: {
      Qatnashdi: 'Qatnashdi',
      Sababli: 'Sababli',
      Sababsiz: 'Sababsiz',
    },
    loading: 'UniCore LMS ma’lumotlari yuklanmoqda...',
    retry: 'Qayta urinish',
  },
  en: {
    brandName: 'UniCore',
    brandSub: 'Smart LMS · Hackathon MVP',
    domainLabel: 'unicore.edu',
    supportLine: 'Support: +998 (71) 200-45-00',
    supportEmail: 'support@unicore.edu',
    copyright: '© 2026 UniCore · Smart University LMS',
    login: {
      eyebrow: 'Unified Academic Learning Platform for Modern Universities',
      heroTitle: 'Student Learning, Assessment & Credit Portal',
      heroDesc:
        'Manage semester courses, lab submissions, weekly timetables, continuous/final exam grades, and real-time attendance from a single multilingual student workspace.',
      heroTags: [
        'Credit-Module System',
        '3 Languages (UZ / EN / RU)',
        'HEMIS / SSO Ready',
        'Live GPA Tracking',
      ],
      heading: 'Sign in',
      subheading: 'Access your student workspace using your Student ID or HEMIS credentials.',
      tabId: 'Student ID & Password',
      tabHemis: 'Sign in via HEMIS',
      studentIdLabel: 'Student ID',
      studentIdPlaceholder: 'e.g. UNI-2026-0418',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      hemisIdLabel: 'HEMIS Student ID',
      hemisIdPlaceholder: 'e.g. 394241100418',
      hemisHint: 'Sign in with your synchronized national HEMIS student identifier.',
      submitId: 'Sign in',
      submitHemis: 'Verify via HEMIS',
      orDivider: 'or',
      demoButton: 'Enter Demo Student Workspace',
      errGeneric: 'Sign-in failed. Please try again.',
      errNetwork: 'Network error connecting to the server.',
    },
    nav: {
      dashboard: 'Dashboard',
      courses: 'My Courses',
      schedule: 'Schedule',
      assignments: 'Assignments',
      grades: 'Grades & GPA',
      attendance: 'Attendance',
      activity: 'Social Activity',
      curriculum: 'Curriculum',
    },
    sidebar: {
      logout: 'Sign out',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close menu',
    },
    header: {
      faculty: 'School of Engineering',
      semesterLabel: '2025–2026 · Spring Term',
    },
    dashboard: {
      welcomePrefix: 'Welcome back,',
      studentMeta: 'School of Engineering · Year 2 · Full-time',
      programPrefix: 'Program: Software Engineering & System Security',
      groupLabel: 'Group',
      goCourses: 'Open Courses',
      goSchedule: 'View Schedule',
      kpiGpa: 'Cumulative GPA',
      kpiGpaSub: (pct) => `Spring average: ${pct}%`,
      kpiCredits: 'Earned Credits',
      kpiCreditsUnit: 'credits',
      kpiCreditsSub: 'Good academic standing',
      kpiAttendance: 'Attendance Rate',
      kpiAttendanceSub: (att, tot) => `${att} / ${tot} hours attended`,
      kpiAssignments: 'Pending Tasks',
      kpiCountSuffix: '',
      kpiAssignmentsDue: 'Upcoming submission deadlines',
      kpiAssignmentsDone: 'All current assignments submitted',
      currentCourses: 'Enrolled Courses',
      viewAll: 'View all',
      creditsUnit: 'credits',
      modulesProgress: (done, total, pct) => `${done}/${total} modules (${pct}%)`,
      openModules: 'Open Modules',
      schedulePreview: 'Weekly Timetable Preview',
      fullSchedule: 'Full Schedule',
      colDayTime: 'Day / Time',
      colSubject: 'Course',
      colType: 'Format',
      colRoom: 'Room',
      upcomingAssignments: 'Upcoming Deadlines',
      allSubmittedMsg:
        'All current assignments are submitted. New tasks will appear here automatically.',
      maxScorePrefix: 'Max',
      uploadAssignment: 'Submit Work',
      announcementsTitle: 'Campus Announcements',
      socialCardTitle: 'Social Activity Rating',
      socialScoreLabel: 'Activity Index',
      socialOpenBtn: 'Open Hub',
      socialSummaryCounts: (ev, el, cl) => `${ev} events · ${el} electives · ${cl} clubs`,
    },
    courses: {
      sidebarTitle: (count) => `Enrolled Courses (${count})`,
      creditsLabel: 'credits',
      semesterSuffix: ' Term',
      masteryLabel: 'Course completion:',
      weekSuffix: 'Week',
      minutesShort: 'min',
      statusDone: 'Completed',
      statusActive: 'In Progress',
      btnDone: 'Completed',
      btnMarkDone: 'Mark as Completed',
      keyConcepts: 'Key concepts:',
      lectureSummaryTitle: (name) => `Lecture notes: ${name}`,
      quizTitle: 'Module Knowledge Check',
      quizCorrectPrefix: 'Correct! ',
      quizNotePrefix: 'Explanation: ',
    },
    schedule: {
      title: 'Weekly Class Schedule',
      subtitle: 'Group SE-204 · Academic Year 2025–2026 · Spring Term (Full-time)',
      allDays: 'All Days',
      sessionsCount: (n) => `${n} sessions`,
      noClasses: 'No scheduled campus classes on this day.',
      pairSuffix: 'Session',
      roomLabel: 'Room:',
    },
    assignments: {
      title: 'Assignments & Lab Submissions',
      subtitle: 'Submit solutions with your repository link or PDF lab report before the deadline.',
      searchPlaceholder: 'Search by course or title...',
      filterAll: 'All',
      emptyTitle: 'No assignments match your filter',
      emptySub: 'Clear the search query or select All statuses.',
      duePrefix: 'Due:',
      submittedAtPrefix: 'Submitted:',
      filePrefix: 'File:',
      feedbackPrefix: 'Instructor feedback:',
      scoreLabel: 'Score',
      maxShort: 'Max:',
      btnUpdate: 'Update Submission',
      btnSubmit: 'Submit',
      modalMaxScore: (s) => `Max score: ${s} pts`,
      closeModal: 'Close modal',
      descLabel: 'Solution notes or short summary',
      descPlaceholder: 'Describe your implementation and verification results...',
      urlLabel: 'GitHub / Project URL (optional)',
      urlPlaceholder: 'https://github.com/student/lab-work',
      fileLabel: 'Attach lab report (optional)',
      selectedFilePrefix: 'Selected file:',
      cancel: 'Cancel',
      saving: 'Submitting...',
      send: 'Submit Solution',
    },
    grades: {
      title: 'Grades & Academic Transcript',
      subtitle: '100-point credit-module grading scale (Continuous 30 · Midterm 30 · Final 40)',
      semAll: 'All Terms',
      sem2: 'Term 2 (Current)',
      sem1: 'Term 1',
      gpaLabel: 'Credit-Weighted GPA',
      creditsEarned: 'Credits Earned',
      avgPercent: 'Average Score',
      colCourse: 'Course Code & Title',
      colCredits: 'Credits',
      colCurrent: 'Current (30)',
      colMidterm: 'Midterm (30)',
      colFinal: 'Final (40)',
      colTotal: 'Total (100)',
      colGrade: 'Grade',
      semSuffix: 'Term',
    },
    attendance: {
      title: 'Electronic Attendance Ledger',
      subtitle:
        'Course-by-course attendance tracking and missed hours monitor (25% absence threshold).',
      overall: 'Overall Attendance',
      attendedHours: 'Attended Hours',
      excusedHours: 'Excused Absence',
      unexcusedHours: 'Unexcused Absence',
      hoursUnit: 'hrs',
      shortPresent: 'Present',
      shortExcused: 'Excused',
      shortAbsent: 'Absent',
      thresholdWarning: '25% absence threshold alert',
      colDate: 'Date',
      colCourse: 'Course',
      colTopicType: 'Topic & Format',
      colHours: 'Hours',
      colStatus: 'Status',
    },
    curriculum: {
      title: 'Curriculum & Digital Library',
      subtitle: 'Software Engineering & System Security · Term 2 Syllabus & Resources',
      totalLoad: 'Total Load',
      modulesUnit: 'modules',
      resourcesCount: (n) => `${n} resource files`,
      resourcesLabel: 'Resources:',
      openMaterials: 'Open Materials',
    },
    activity: {
      title: 'Social Activity, Electives & Clubs',
      subtitle:
        'Automated university evaluation of student engagement across campus events, extracurricular courses, and student clubs.',
      overallIndexLabel: 'Social Activity Score',
      rubricNote: '100-point rubric (Events 45 · Extracurriculars 30 · Clubs 25)',
      totalHoursLabel: 'Logged Activity Hours',
      hoursUnit: 'hrs',
      pointsUnit: 'pts',
      eventsPtsLabel: 'Events',
      electivesPtsLabel: 'Extracurriculars',
      clubsPtsLabel: 'Student Clubs',
      tiers: {
        starter: 'Starter',
        moderate: 'Moderate',
        active: 'Active Student',
        exemplary: 'Exemplary Leader',
      },
      tabs: {
        all: 'All Sections',
        events: 'Events',
        electives: 'Extracurricular Courses',
        clubs: 'Clubs Directory',
      },
      searchPlaceholder: 'Search events, elective courses, or clubs...',
      emptyTitle: 'No matching items found',
      emptySub: 'Clear your search query or switch category tabs.',
      eventsSectionTitle: 'Campus Events & Hackathons',
      eventsSectionSub: 'Register for upcoming events and verify attendance to earn points.',
      electivesSectionTitle: 'Extracurricular Study Courses',
      electivesSectionSub: 'Optional skill-building courses outside your core degree curriculum.',
      clubsSectionTitle: 'Student Clubs Directory',
      clubsSectionSub: 'Join student-led communities and participate in weekly campus sessions.',
      statusAttended: 'Attended (Verified)',
      statusRegistered: 'Registered',
      statusOpen: 'Open',
      btnRegisterEvent: 'Register',
      btnCancelEvent: 'Cancel',
      btnConfirmAttendance: 'Verify Attendance (+pts)',
      btnRevokeAttendance: 'Undo Attendance',
      weeklyHoursLabel: (h) => `${h} hrs / week`,
      lessonsProgress: (done, total) => `${done} / ${total} sessions`,
      statusEnrolled: 'Enrolled',
      statusAvailable: 'Open Enrollment',
      btnEnrollCourse: 'Enroll',
      btnLeaveCourse: 'Leave',
      btnCompleteLesson: '+1 Complete Session',
      btnCompletedAll: 'Course Completed',
      membersCount: (n) => `${n} members`,
      leadLabel: 'Coordinator:',
      statusMember: 'Member',
      statusNotMember: 'Not joined',
      btnJoinClub: 'Join Club',
      btnLeaveClub: 'Leave Club',
      eventCategories: {
        Xakaton: 'Hackathon',
        Konferensiya: 'Conference',
        Volontyorlik: 'Volunteering',
        Sport: 'Sports',
        Seminar: 'Career Fair',
      },
      electiveFormats: {
        Online: 'Online',
        Campus: 'On Campus',
        Hybrid: 'Hybrid',
      },
      clubCategories: {
        Texnologiya: 'Technology',
        'Ilm-fan': 'Science & Hardware',
        Madaniyat: 'Culture & Volunteering',
        Sport: 'Sports',
        Debat: 'Debate',
      },
    },
    days: {
      Dushanba: 'Monday',
      Seshanba: 'Tuesday',
      Chorshanba: 'Wednesday',
      Payshanba: 'Thursday',
      Juma: 'Friday',
      Shanba: 'Saturday',
    },
    lessonTypes: {
      'Ma’ruza': 'Lecture',
      Amaliy: 'Practice',
      Laboratoriya: 'Lab',
    },
    assignmentStatuses: {
      Kutilmoqda: 'Pending',
      Topshirilgan: 'Submitted',
      Baholangan: 'Graded',
      'Muddati o‘tgan': 'Overdue',
    },
    attendanceStatuses: {
      Qatnashdi: 'Present',
      Sababli: 'Excused',
      Sababsiz: 'Absent',
    },
    loading: 'Loading UniCore LMS workspace...',
    retry: 'Retry',
  },
  ru: {
    brandName: 'UniCore',
    brandSub: 'Smart LMS · Hackathon MVP',
    domainLabel: 'unicore.edu',
    supportLine: 'Поддержка: +998 (71) 200-45-00',
    supportEmail: 'support@unicore.edu',
    copyright: '© 2026 UniCore · Smart University LMS',
    login: {
      eyebrow: 'Единая образовательная платформа для современных университетов',
      heroTitle: 'Единая система обучения, рейтинга и посещаемости',
      heroDesc:
        'Управляйте учебными дисциплинами, лабораторными заданиями, расписанием занятий, текущими и итоговыми баллами, а также электронной посещаемостью из одного кабинета.',
      heroTags: [
        'Кредитно-модульная система',
        '3 языка (UZ / EN / RU)',
        'Интеграция с HEMIS',
        'Расчёт GPA в реальном времени',
      ],
      heading: 'Вход в систему',
      subheading: 'Войдите в личный кабинет по ID студента или через профиль HEMIS.',
      tabId: 'ID студента и пароль',
      tabHemis: 'Вход через HEMIS',
      studentIdLabel: 'ID студента',
      studentIdPlaceholder: 'Например: UNI-2026-0418',
      passwordLabel: 'Пароль',
      passwordPlaceholder: 'Введите пароль',
      hemisIdLabel: 'HEMIS ID студента',
      hemisIdPlaceholder: 'Например: 394241100418',
      hemisHint: 'Вход по единому идентификатору студента системы HEMIS.',
      submitId: 'Войти в кабинет',
      submitHemis: 'Подтвердить через HEMIS',
      orDivider: 'или',
      demoButton: 'Открыть демо-кабинет студента',
      errGeneric: 'Ошибка входа. Попробуйте снова.',
      errNetwork: 'Ошибка соединения с сервером.',
    },
    nav: {
      dashboard: 'Главная',
      courses: 'Мои курсы',
      schedule: 'Расписание',
      assignments: 'Задания',
      grades: 'Оценки и GPA',
      attendance: 'Посещаемость',
      activity: 'Соц. активность',
      curriculum: 'Учебный план',
    },
    sidebar: {
      logout: 'Выйти из кабинета',
      openMenu: 'Открыть меню навигации',
      closeMenu: 'Закрыть меню',
    },
    header: {
      faculty: 'Факультет инженерии',
      semesterLabel: '2025–2026 · 2-семестр',
    },
    dashboard: {
      welcomePrefix: 'Добро пожаловать,',
      studentMeta: 'Факультет инженерии · 2-курс · Очное',
      programPrefix: 'Направление: Программная инженерия и безопасность систем',
      groupLabel: 'Группа',
      goCourses: 'К курсам',
      goSchedule: 'Расписание',
      kpiGpa: 'Общий GPA',
      kpiGpaSub: (pct) => `Средний балл (2-сем): ${pct}%`,
      kpiCredits: 'Освоено кредитов',
      kpiCreditsUnit: 'кредитов',
      kpiCreditsSub: 'Академической задолженности нет',
      kpiAttendance: 'Посещаемость',
      kpiAttendanceSub: (att, tot) => `${att} / ${tot} часов посещено`,
      kpiAssignments: 'Активные задания',
      kpiCountSuffix: '',
      kpiAssignmentsDue: 'Приближаются сроки сдачи',
      kpiAssignmentsDone: 'Все текущие задания сданы',
      currentCourses: 'Дисциплины семестра',
      viewAll: 'Все',
      creditsUnit: 'кр.',
      modulesProgress: (done, total, pct) => `${done}/${total} модулей (${pct}%)`,
      openModules: 'Открыть модули',
      schedulePreview: 'Фрагмент расписания',
      fullSchedule: 'Всё расписание',
      colDayTime: 'День / Время',
      colSubject: 'Дисциплина',
      colType: 'Формат',
      colRoom: 'Ауд.',
      upcomingAssignments: 'Ближайшие задания',
      allSubmittedMsg: 'Все текущие задания сданы. Новые работы появятся здесь автоматически.',
      maxScorePrefix: 'Макс',
      uploadAssignment: 'Загрузить работу',
      announcementsTitle: 'Объявления',
      socialCardTitle: 'Рейтинг соц. активности',
      socialScoreLabel: 'Индекс активности',
      socialOpenBtn: 'Открыть',
      socialSummaryCounts: (ev, el, cl) => `${ev} мероприятий · ${el} доп. курсов · ${cl} клубов`,
    },
    courses: {
      sidebarTitle: (count) => `Дисциплины плана (${count})`,
      creditsLabel: 'кр.',
      semesterSuffix: '-семестр',
      masteryLabel: 'Прогресс освоения:',
      weekSuffix: 'неделя',
      minutesShort: 'мин',
      statusDone: 'Освоено',
      statusActive: 'Изучается',
      btnDone: 'Завершено',
      btnMarkDone: 'Отметить пройденным',
      keyConcepts: 'Ключевые понятия:',
      lectureSummaryTitle: (name) => `Конспект лекции: ${name}`,
      quizTitle: 'Тест для самопроверки',
      quizCorrectPrefix: 'Верно! ',
      quizNotePrefix: 'Пояснение: ',
    },
    schedule: {
      title: 'Недельное расписание занятий',
      subtitle: 'Группа SE-204 · 2025–2026 учебный год · 2-семестр (Очное)',
      allDays: 'Все дни',
      sessionsCount: (n) => `${n} занятий`,
      noClasses: 'На этот день аудиторные занятия не запланированы.',
      pairSuffix: '-пара',
      roomLabel: 'Ауд.:',
    },
    assignments: {
      title: 'Задания и лабораторные работы',
      subtitle: 'Прикрепляйте ссылку на репозиторий или отчёт до окончания срока сдачи.',
      searchPlaceholder: 'Поиск по дисциплине или названию...',
      filterAll: 'Все',
      emptyTitle: 'По выбранному фильтру задания не найдены',
      emptySub: 'Очистите строку поиска или выберите все статусы.',
      duePrefix: 'Срок:',
      submittedAtPrefix: 'Сдано:',
      filePrefix: 'Файл:',
      feedbackPrefix: 'Комментарий преподавателя:',
      scoreLabel: 'Балл',
      maxShort: 'Макс:',
      btnUpdate: 'Обновить ответ',
      btnSubmit: 'Сдать работу',
      modalMaxScore: (s) => `Максимум: ${s} баллов`,
      closeModal: 'Закрыть окно',
      descLabel: 'Описание решения или краткий отчёт',
      descPlaceholder: 'Опишите выполненную работу и результаты проверки...',
      urlLabel: 'Ссылка на GitHub / проект (необязательно)',
      urlPlaceholder: 'https://github.com/student/lab-work',
      fileLabel: 'Прикрепить файл отчёта (необязательно)',
      selectedFilePrefix: 'Выбран файл:',
      cancel: 'Отмена',
      saving: 'Отправка...',
      send: 'Отправить решение',
    },
    grades: {
      title: 'Оценки и зачётная книжка',
      subtitle: '100-балльная система оценивания (Текущий 30 · Рубежный 30 · Итоговый 40)',
      semAll: 'Все семестры',
      sem2: '2-семестр (Текущий)',
      sem1: '1-семестр',
      gpaLabel: 'Средний балл GPA',
      creditsEarned: 'Освоенные кредиты',
      avgPercent: 'Средний процент',
      colCourse: 'Код и название дисциплины',
      colCredits: 'Кредиты',
      colCurrent: 'Текущий (30)',
      colMidterm: 'Рубеж. (30)',
      colFinal: 'Итоговый (40)',
      colTotal: 'Итого (100)',
      colGrade: 'Оценка',
      semSuffix: '-семестр',
    },
    attendance: {
      title: 'Электронный журнал посещаемости',
      subtitle:
        'Статистика посещения занятий и учёт пропущенных часов по предметам (порог 25%).',
      overall: 'Общая посещаемость',
      attendedHours: 'Посещено часов',
      excusedHours: 'По уважительной',
      unexcusedHours: 'Без уважительной',
      hoursUnit: 'ч.',
      shortPresent: 'Посетил',
      shortExcused: 'Уважит.',
      shortAbsent: 'Пропуск',
      thresholdWarning: 'Предупреждение: порог 25%',
      colDate: 'Дата',
      colCourse: 'Дисциплина',
      colTopicType: 'Тема и формат',
      colHours: 'Часы',
      colStatus: 'Статус',
    },
    curriculum: {
      title: 'Учебный план и электронная библиотека',
      subtitle: 'Программная инженерия и безопасность систем · Программа 2-семестра',
      totalLoad: 'Общая нагрузка',
      modulesUnit: 'модулей',
      resourcesCount: (n) => `${n} файлов материалов`,
      resourcesLabel: 'Материалы:',
      openMaterials: 'Открыть материалы',
    },
    activity: {
      title: 'Социальная активность, курсы и клубы',
      subtitle:
        'Оценка внеучебной активности студента: участие в мероприятиях, дополнительные факультативы и студенческие клубы.',
      overallIndexLabel: 'Оценка соц. активности',
      rubricNote: '100-балльная шкала (Мероприятия 45 · Доп. курсы 30 · Клубы 25)',
      totalHoursLabel: 'Часы активности',
      hoursUnit: 'ч.',
      pointsUnit: 'баллов',
      eventsPtsLabel: 'Мероприятия',
      electivesPtsLabel: 'Внеучебные курсы',
      clubsPtsLabel: 'Студенческие клубы',
      tiers: {
        starter: 'Начальный',
        moderate: 'Средний',
        active: 'Активный',
        exemplary: 'Образцовый лидер',
      },
      tabs: {
        all: 'Все разделы',
        events: 'Мероприятия',
        electives: 'Доп. дисциплины',
        clubs: 'Список клубов',
      },
      searchPlaceholder: 'Поиск мероприятий, курсов или клубов...',
      emptyTitle: 'По вашему запросу ничего не найдено',
      emptySub: 'Измените поисковый запрос или переключите вкладку.',
      eventsSectionTitle: 'Университетские мероприятия и хакатоны',
      eventsSectionSub: 'Регистрируйтесь и подтверждайте участие для начисления баллов.',
      electivesSectionTitle: 'Дисциплины для внеучебного изучения',
      electivesSectionSub: 'Дополнительные курсы развития навыков вне основной учебной программы.',
      clubsSectionTitle: 'Список студенческих клубов',
      clubsSectionSub: 'Присоединяйтесь к сообществам по интересам и еженедельным встречам.',
      statusAttended: 'Участие подтверждено',
      statusRegistered: 'Зарегистрирован',
      statusOpen: 'Открыта запись',
      btnRegisterEvent: 'Записаться',
      btnCancelEvent: 'Отменить',
      btnConfirmAttendance: 'Подтвердить участие (+балл)',
      btnRevokeAttendance: 'Снять отметку',
      weeklyHoursLabel: (h) => `${h} ч. / неделю`,
      lessonsProgress: (done, total) => `${done} / ${total} занятий`,
      statusEnrolled: 'Записан',
      statusAvailable: 'Свободная запись',
      btnEnrollCourse: 'Записаться на курс',
      btnLeaveCourse: 'Покинуть',
      btnCompleteLesson: '+1 завершить занятие',
      btnCompletedAll: 'Курс завершён',
      membersCount: (n) => `${n} участников`,
      leadLabel: 'Координатор:',
      statusMember: 'Участник клуба',
      statusNotMember: 'Не состоит',
      btnJoinClub: 'Вступить в клуб',
      btnLeaveClub: 'Выйти из клуба',
      eventCategories: {
        Xakaton: 'Хакатон',
        Konferensiya: 'Конференция',
        Volontyorlik: 'Волонтёрство',
        Sport: 'Спорт',
        Seminar: 'Карьерный форум',
      },
      electiveFormats: {
        Online: 'Онлайн',
        Campus: 'В кампусе',
        Hybrid: 'Гибрид',
      },
      clubCategories: {
        Texnologiya: 'Технологии',
        'Ilm-fan': 'Наука и инженерия',
        Madaniyat: 'Культура и волонтёрство',
        Sport: 'Спорт',
        Debat: 'Дебаты',
      },
    },
    days: {
      Dushanba: 'Понедельник',
      Seshanba: 'Вторник',
      Chorshanba: 'Среда',
      Payshanba: 'Четверг',
      Juma: 'Пятница',
      Shanba: 'Суббота',
    },
    lessonTypes: {
      'Ma’ruza': 'Лекция',
      Amaliy: 'Практика',
      Laboratoriya: 'Лабораторная',
    },
    assignmentStatuses: {
      Kutilmoqda: 'Ожидает',
      Topshirilgan: 'Сдано',
      Baholangan: 'Оценено',
      'Muddati o‘tgan': 'Просрочено',
    },
    attendanceStatuses: {
      Qatnashdi: 'Посетил',
      Sababli: 'Уважит.',
      Sababsiz: 'Пропуск',
    },
    loading: 'Загрузка данных UniCore LMS...',
    retry: 'Повторить',
  },
};

export interface LocalizedCourseMeta {
  title: string;
  instructorRole: string;
  scheduleSummary: string;
  room: string;
}

const COURSE_I18N: Record<string, Record<'en' | 'ru', LocalizedCourseMeta>> = {
  'crs-netsec': {
    en: {
      title: 'Network & System Security',
      instructorRole: 'Senior Lecturer, Cybersecurity & Networks',
      scheduleSummary: 'Mon 09:00 · Wed 10:30',
      room: 'B-304 · Security Lab',
    },
    ru: {
      title: 'Сетевая и системная безопасность',
      instructorRole: 'Старший преподаватель кафедры безопасности',
      scheduleSummary: 'Пн 09:00 · Ср 10:30',
      room: 'B-304 · Лаборатория ИБ',
    },
  },
  'crs-algo': {
    en: {
      title: 'Algorithms & Applied Cryptography',
      instructorRole: 'Head of Applied Mathematics & Algorithms',
      scheduleSummary: 'Tue 10:30 · Thu 09:00',
      room: 'A-210 · Lecture Hall',
    },
    ru: {
      title: 'Алгоритмы и прикладная криптография',
      instructorRole: 'Заведующий кафедрой алгоритмов',
      scheduleSummary: 'Вт 10:30 · Чт 09:00',
      room: 'A-210 · Лекционный зал',
    },
  },
  'crs-se': {
    en: {
      title: 'Secure Software Engineering & Backend',
      instructorRole: 'Associate Professor of Software Engineering',
      scheduleSummary: 'Tue 13:00 · Fri 10:30',
      room: 'C-105 · Technopark',
    },
    ru: {
      title: 'Безопасная программная инженерия и Backend',
      instructorRole: 'Доцент кафедры программной инженерии',
      scheduleSummary: 'Вт 13:00 · Пт 10:30',
      room: 'C-105 · Технопарк',
    },
  },
  'crs-forensics': {
    en: {
      title: 'Digital Forensics Fundamentals',
      instructorRole: 'Senior Lecturer, Systems & Forensics',
      scheduleSummary: 'Wed 14:30 · Sat 09:00',
      room: 'B-302 · Forensics Lab',
    },
    ru: {
      title: 'Основы цифровой криминалистики',
      instructorRole: 'Старший преподаватель системного анализа',
      scheduleSummary: 'Ср 14:30 · Сб 09:00',
      room: 'B-302 · Лаборатория форензики',
    },
  },
};

export interface LocalizedModuleMeta {
  title: string;
  summary: string;
  quiz?: {
    question: string;
    options: string[];
    explanation: string;
  };
}

const MODULE_I18N: Record<string, Record<'en' | 'ru', LocalizedModuleMeta>> = {
  'mod-net-1': {
    en: {
      title: 'Module 1: TCP/IP Protocols & Packet Analysis',
      summary:
        'Inspecting network traffic across OSI and TCP/IP layers, Wireshark display filters, and detecting ARP/DNS spoofing vectors.',
      quiz: {
        question: 'Which packet sequence establishes a standard TCP connection?',
        options: ['ACK → SYN → FIN', 'SYN → SYN-ACK → ACK', 'FIN → ACK → RST'],
        explanation: 'The TCP 3-way handshake consists of SYN, SYN-ACK, and ACK packets.',
      },
    },
    ru: {
      title: 'Модуль 1: Протоколы TCP/IP и анализ пакетов',
      summary:
        'Мониторинг трафика на уровнях OSI и TCP/IP, фильтры Wireshark и выявление атак ARP/DNS spoofing.',
      quiz: {
        question: 'Какая последовательность пакетов устанавливает TCP-соединение?',
        options: ['ACK → SYN → FIN', 'SYN → SYN-ACK → ACK', 'FIN → ACK → RST'],
        explanation: 'Трёхэтапное рукопожатие TCP состоит из пакетов SYN, SYN-ACK и ACK.',
      },
    },
  },
  'mod-net-2': {
    en: {
      title: 'Module 2: Stateful Firewalls & IDS/IPS Architecture',
      summary:
        'Writing stateful and next-gen firewall rules and blocking malicious payloads using Suricata/Snort signatures.',
      quiz: {
        question: 'What is the primary difference between IDS and IPS?',
        options: [
          'IDS only alerts and logs, while IPS actively blocks traffic inline',
          'IPS only encrypts user passwords',
          'Both perform identical passive monitoring',
        ],
        explanation: 'IDS detects and logs anomalies; IPS sits inline to actively block threats.',
      },
    },
    ru: {
      title: 'Модуль 2: Межсетевые экраны и архитектура IDS/IPS',
      summary:
        'Настройка правил Stateful Firewall и блокировка подозрительного трафика по сигнатурам Suricata/Snort.',
      quiz: {
        question: 'В чём главное отличие систем IDS и IPS?',
        options: [
          'IDS только предупреждает, а IPS активно блокирует трафик',
          'IPS занимается только шифрованием паролей',
          'Обе системы выполняют одинаковую функцию',
        ],
        explanation: 'IDS фиксирует и оповещает о вторжениях, тогда как IPS блокирует их в реальном времени.',
      },
    },
  },
  'mod-net-3': {
    en: {
      title: 'Module 3: TLS 1.3 Encryption & Zero-Trust Networks',
      summary:
        'Public Key Infrastructure (PKI), certificate chains, TLS 1.3 handshake optimization, and mutual TLS authentication.',
      quiz: {
        question: 'What is the core principle of the Zero-Trust model?',
        options: [
          'Automatically trust internal network traffic',
          'Never trust by default, verify every request explicitly',
          'Only deploy a perimeter VPN',
        ],
        explanation: 'Zero-Trust authenticates and authorizes every user and device regardless of network location.',
      },
    },
    ru: {
      title: 'Модуль 3: Шифрование TLS 1.3 и сети Zero-Trust',
      summary:
        'Инфраструктура открытых ключей (PKI), цепочки сертификатов, TLS 1.3 и взаимная аутентификация mTLS.',
      quiz: {
        question: 'Каков базовый принцип архитектуры Zero-Trust?',
        options: [
          'Автоматически доверять внутренней сети',
          'Никому не доверяй по умолчанию — проверяй каждый запрос',
          'Достаточно установить корпоративный VPN',
        ],
        explanation: 'Zero-Trust требует проверки каждого пользователя и устройства независимо от расположения в сети.',
      },
    },
  },
  'mod-alg-1': {
    en: {
      title: 'Module 1: Recursion, Dynamic Programming & Asymptotics',
      summary:
        'Divide-and-conquer O(n log n) algorithms, Call Stack depth analysis, and memoization techniques.',
    },
    ru: {
      title: 'Модуль 1: Рекурсия, динамическое программирование и асимптотика',
      summary:
        'Алгоритмы «разделяй и властвуй» O(n log n), анализ глубины стека вызовов и мемоизация.',
    },
  },
  'mod-alg-2': {
    en: {
      title: 'Module 2: Symmetric Ciphers (AES-256) & Hash Functions',
      summary:
        'SHA-256 collision resistance, AES block modes (CBC, GCM), and HMAC message integrity verification.',
      quiz: {
        question: 'What extra guarantee does AES-GCM provide over AES-CBC?',
        options: [
          'Both confidentiality and authenticated integrity (AEAD)',
          'Reduces key length to 8 bits',
          'Replaces cryptographic hash functions',
        ],
        explanation: 'GCM provides Authenticated Encryption with Associated Data (AEAD).',
      },
    },
    ru: {
      title: 'Модуль 2: Симметричное шифрование (AES-256) и хеш-функции',
      summary:
        'Стойкость SHA-256 к коллизиям, режимы шифрования AES (CBC, GCM) и проверка целостности HMAC.',
      quiz: {
        question: 'Какое преимущество даёт режим AES-GCM по сравнению с AES-CBC?',
        options: [
          'Одновременное шифрование и аутентифицированная целостность (AEAD)',
          'Сокращает длину ключа до 8 бит',
          'Полностью заменяет хеш-функции',
        ],
        explanation: 'Режим GCM обеспечивает аутентифицированное шифрование с присоединёнными данными (AEAD).',
      },
    },
  },
  'mod-se-1': {
    en: {
      title: 'Module 1: OWASP Top-10 & Server-Side Validation',
      summary:
        'Preventing SQL Injection, XSS, CSRF, and BOLA vulnerabilities alongside secure JWT session management.',
    },
    ru: {
      title: 'Модуль 1: OWASP Top-10 и серверная валидация',
      summary:
        'Защита от SQL Injection, XSS, CSRF и BOLA, а также безопасное управление токенами JWT.',
    },
  },
  'mod-se-2': {
    en: {
      title: 'Module 2: Microservices API Gateway & Audit Logs',
      summary:
        'Authentication chains at the REST API gateway, idempotent payment/write transactions, and security audit trails.',
    },
    ru: {
      title: 'Модуль 2: API-шлюз микросервисов и журналы аудита',
      summary:
        'Цепочки аутентификации в REST API, идемпотентные транзакции и ведение журнала аудита безопасности.',
    },
  },
  'mod-df-1': {
    en: {
      title: 'Module 1: Volatile Memory (RAM) & Disk Acquisition',
      summary:
        'Capturing bit-by-bit memory dumps with SHA-256 checksums while preserving a strict Chain of Custody.',
    },
    ru: {
      title: 'Модуль 1: Снятие дампов оперативной памяти (RAM) и дисков',
      summary:
        'Побитовое копирование памяти с контрольными суммами SHA-256 и соблюдением цепочки сохранности улик.',
    },
  },
};

const ASSIGNMENT_I18N: Record<
  string,
  Record<'en' | 'ru', { title: string; description: string; feedback?: string }>
> = {
  'asg-1': {
    en: {
      title: 'Lab #2: Suricata Rules & PCAP Traffic Inspection',
      description:
        'Analyze the provided packet capture for SSH brute-force and DNS exfiltration signatures and author 3 custom Suricata rules.',
    },
    ru: {
      title: 'Лабораторная #2: Правила Suricata и анализ PCAP-трафика',
      description:
        'Проанализируйте дамп трафика на наличие SSH brute-force и DNS-эксфильтрации и составьте 3 правила Suricata.',
    },
  },
  'asg-2': {
    en: {
      title: 'Practice #3: AES-256-GCM Authenticated Encryption',
      description:
        'Implement authenticated AES-GCM encryption and authentication tag verification in TypeScript or Python.',
    },
    ru: {
      title: 'Практическая работа #3: Модуль шифрования AES-256-GCM',
      description:
        'Реализуйте аутентифицированное шифрование AES-GCM и проверку тега целостности на TypeScript или Python.',
    },
  },
  'asg-3': {
    en: {
      title: 'Backend API Rate Limiting & RBAC Protection',
      description:
        'Add role-based access control (RBAC) and per-IP sliding-window rate limiting middleware to Express routes.',
    },
    ru: {
      title: 'Защита Backend API: Rate Limit и ролевой контроль (RBAC)',
      description:
        'Добавьте middleware контроля доступа по ролям (RBAC) и ограничения частоты запросов для маршрутов Express.',
    },
  },
  'asg-4': {
    en: {
      title: 'Lab #1: Detecting ARP Spoofing with Wireshark',
      description:
        'Filter spoofed ARP replies in a local subnet and document the verified MAC-to-IP binding table.',
      feedback: 'Clear and systematic analysis. MAC vendor verification is also spot-on.',
    },
    ru: {
      title: 'Лабораторная #1: Выявление ARP spoofing в Wireshark',
      description:
        'Отфильтруйте поддельные ARP-ответы в локальной сети и задокументируйте таблицу соответствия MAC-IP.',
      feedback: 'Чёткий и системный анализ. Проверка производителей MAC выполнена отлично.',
    },
  },
};

const GRADE_TITLE_I18N: Record<string, Record<'en' | 'ru', string>> = {
  'CS-204': { en: 'Network & System Security', ru: 'Сетевая и системная безопасность' },
  'CS-208': { en: 'Algorithms & Applied Cryptography', ru: 'Алгоритмы и прикладная криптография' },
  'SE-202': { en: 'Secure Software Engineering & Backend', ru: 'Безопасная программная инженерия и Backend' },
  'DF-206': { en: 'Digital Forensics Fundamentals', ru: 'Основы цифровой криминалистики' },
  'CS-101': { en: 'Programming Fundamentals (C++ / Python)', ru: 'Основы программирования (C++ / Python)' },
  'MA-103': { en: 'Discrete Mathematics & Logic', ru: 'Дискретная математика и логика' },
  'OS-105': { en: 'Operating Systems (Linux Kernel)', ru: 'Операционные системы (ядро Linux)' },
};

const ANNOUNCEMENT_I18N: Record<
  string,
  Record<'en' | 'ru', { title: string; source: string; summary: string }>
> = {
  'ann-1': {
    en: {
      title: 'Spring Final Examination Schedule Published',
      source: 'School of Engineering Dean’s Office',
      summary:
        'Spring final exams begin on December 18. All laboratory reports must be submitted by December 15.',
    },
    ru: {
      title: 'Опубликовано расписание итоговых экзаменов',
      source: 'Деканат факультета инженерии',
      summary:
        'Итоговые экзамены семестра начинаются 18 декабря. Все лабораторные работы должны быть сданы до 15 декабря.',
    },
  },
  'ann-2': {
    en: {
      title: 'UniHack 2026 EdTech & Security Hackathon Registration',
      source: 'Innovation Hub · Campus Lab',
      summary:
        'Team registration is open for the 48-hour EdTech & Engineering Hackathon held in Building B-304.',
    },
    ru: {
      title: 'Регистрация на хакатон UniHack 2026',
      source: 'Инновационный центр · Кампус',
      summary:
        'Открыта регистрация команд на 48-часовой хакатон по EdTech и программной инженерии в аудитории B-304.',
    },
  },
};

export function localizeCourseTitle(courseId: string, code: string, fallback: string, lang: SlmsLang): string {
  if (lang === 'uz') return fallback;
  return COURSE_I18N[courseId]?.[lang]?.title ?? GRADE_TITLE_I18N[code]?.[lang] ?? fallback;
}

export function localizeCourseMeta(
  courseId: string,
  fallback: LocalizedCourseMeta,
  lang: SlmsLang
): LocalizedCourseMeta {
  if (lang === 'uz') return fallback;
  return COURSE_I18N[courseId]?.[lang] ?? fallback;
}

export function localizeModuleMeta(
  moduleId: string,
  fallback: LocalizedModuleMeta,
  lang: SlmsLang
): LocalizedModuleMeta {
  if (lang === 'uz') return fallback;
  return MODULE_I18N[moduleId]?.[lang] ?? fallback;
}

export function localizeAssignmentMeta(
  assignmentId: string,
  fallback: { title: string; description: string; feedback?: string },
  lang: SlmsLang
): { title: string; description: string; feedback?: string } {
  if (lang === 'uz') return fallback;
  const entry = ASSIGNMENT_I18N[assignmentId]?.[lang];
  if (!entry) return fallback;
  return {
    title: entry.title,
    description: entry.description,
    feedback: entry.feedback ?? fallback.feedback,
  };
}

export function localizeAnnouncement(
  id: string,
  fallback: { title: string; source: string; summary: string },
  lang: SlmsLang
): { title: string; source: string; summary: string } {
  if (lang === 'uz') return fallback;
  return ANNOUNCEMENT_I18N[id]?.[lang] ?? fallback;
}

const EVENT_I18N: Record<
  string,
  Record<'en' | 'ru', { title: string; location: string; organizer: string; description: string }>
> = {
  'evt-1': {
    en: {
      title: 'UniHack 2026: EdTech & Smart Campus Hackathon',
      location: 'Main Building · Coworking Hall',
      organizer: 'Innovation Center',
      description:
        '48-hour team product hackathon. Winning teams receive incubation grants and social leadership credits.',
    },
    ru: {
      title: 'UniHack 2026: Хакатон EdTech & Smart Campus',
      location: 'Главный корпус · Коворкинг',
      organizer: 'Центр инноваций',
      description:
        '48-часовой командный хакатон по созданию образовательных проектов. Победители получают грант и баллы активности.',
    },
  },
  'evt-2': {
    en: {
      title: 'Green Campus: Tree Planting & Eco-Volunteering Day',
      location: 'University Botanical Park',
      organizer: 'Student Council',
      description:
        'Campus-wide volunteering initiative planting 120 trees alongside faculty mentors and student teams.',
    },
    ru: {
      title: 'Зелёный кампус: день посадки деревьев и эковолонтёрства',
      location: 'Университетский парк',
      organizer: 'Студенческий совет',
      description:
        'Общеуниверситетская волонтёрская акция по высадке 120 декоративных деревьев на территории кампуса.',
    },
  },
  'evt-3': {
    en: {
      title: 'Open Source & Distributed Systems Conference',
      location: 'Block B · Main Auditorium',
      organizer: 'School of Engineering',
      description:
        'Industry practitioners share hands-on talks on high-throughput architectures and cloud engineering.',
    },
    ru: {
      title: 'Конференция Open Source и архитектура систем',
      location: 'Блок B · Большой актовый зал',
      organizer: 'Факультет инженерии',
      description:
        'Практические доклады индустриальных экспертов о высоконагруженных системах и облачных технологиях.',
    },
  },
  'evt-4': {
    en: {
      title: 'Career Day: Tech Internship & Recruiting Fair',
      location: 'Block C · Atrium',
      organizer: 'Career Center',
      description:
        'Direct interviews, portfolio reviews, and internship tracks with 30+ partner technology companies.',
    },
    ru: {
      title: 'День карьеры: ярмарка IT-компаний и стажировок',
      location: 'Блок C · Атриум',
      organizer: 'Центр карьеры',
      description:
        'Личные собеседования, разбор резюме и отбор на стажировки в более чем 30 технологических компаниях.',
    },
  },
  'evt-5': {
    en: {
      title: 'Inter-Faculty Chess & Esports Championship',
      location: 'Sports Complex · Hall 2',
      organizer: 'University Sports Club',
      description:
        'Annual inter-faculty blitz chess and strategic team tournament for students.',
    },
    ru: {
      title: 'Межфакультетский турнир по шахматам и киберспорту',
      location: 'Спорткомплекс · Зал 2',
      organizer: 'Спортивный клуб',
      description:
        'Командное и личное первенство среди студентов всех факультетов университета.',
    },
  },
};

const ELECTIVE_I18N: Record<
  string,
  Record<'en' | 'ru', { title: string; track: string; description: string }>
> = {
  'elc-1': {
    en: {
      title: 'Applied Machine Learning & Python Data Science',
      track: 'Engineering & Analytics',
      description:
        'Extracurricular practical workshop covering Pandas pipelines, scikit-learn models, and real datasets.',
    },
    ru: {
      title: 'Прикладной ИИ и Data Science на Python',
      track: 'Технологии и аналитика',
      description:
        'Внеучебный практический курс по моделям машинного обучения, Pandas и анализу реальных наборов данных.',
    },
  },
  'elc-2': {
    en: {
      title: 'Academic English & IELTS Speaking Lab',
      track: 'Languages & Communication',
      description:
        'Focused sessions for international research papers, conference pitches, and academic fluency.',
    },
    ru: {
      title: 'Академический английский и практика IELTS Speaking',
      track: 'Языки и коммуникации',
      description:
        'Занятия для подготовки научных публикаций, презентаций на конференциях и уверенного устного выступления.',
    },
  },
  'elc-3': {
    en: {
      title: 'Startup Product Management & Venture Pitching',
      track: 'Entrepreneurship',
      description:
        'Hands-on elective on MVP validation, product discovery, and investor unit economics.',
    },
    ru: {
      title: 'Стартап-менеджмент, Pitch и продуктовый дизайн',
      track: 'Предпринимательство',
      description:
        'Факультатив по проверке гипотез MVP, расчёту unit-экономики и защите стартапа перед инвесторами.',
    },
  },
  'elc-4': {
    en: {
      title: 'Public Speaking & Parliamentary Debate',
      track: 'Leadership & Soft Skills',
      description:
        'Structured rhetoric, stage confidence, and evidence-based persuasive argumentation.',
    },
    ru: {
      title: 'Ораторское искусство и академические дебаты',
      track: 'Гибкие навыки',
      description:
        'Практика уверенных публичных выступлений, логической аргументации и командных переговоров.',
    },
  },
};

const CLUB_I18N: Record<
  string,
  Record<'en' | 'ru', { name: string; meetingSchedule: string; room: string; description: string }>
> = {
  'clb-1': {
    en: {
      name: 'UniCore Dev & Engineering Community',
      meetingSchedule: 'Thursday · 17:00',
      room: 'B-304 · Coworking',
      description:
        'Full-stack engineering, open-source sprints, peer code reviews, and hackathon team prep.',
    },
    ru: {
      name: 'Сообщество разработчиков UniCore Dev',
      meetingSchedule: 'Четверг · 17:00',
      room: 'B-304 · Коворкинг',
      description:
        'Full-stack разработка, open-source проекты, code review и совместная подготовка к хакатонам.',
    },
  },
  'clb-2': {
    en: {
      name: 'Parliamentary Debate & Model UN Society',
      meetingSchedule: 'Tuesday · 17:30',
      room: 'A-205',
      description:
        'Weekly trilingual debates covering technology policy, economics, and global affairs.',
    },
    ru: {
      name: 'Клуб парламентских дебатов и международных дискуссий',
      meetingSchedule: 'Вторник · 17:30',
      room: 'A-205',
      description:
        'Еженедельные дебаты на узбекском, английском и русском языках по экономическим и технологическим темам.',
    },
  },
  'clb-3': {
    en: {
      name: 'Robotics & Embedded IoT Makerspace',
      meetingSchedule: 'Friday · 16:30',
      room: 'C-108 · Maker Lab',
      description:
        'Hardware prototyping club building Arduino, ESP32 sensor nodes, and autonomous rovers.',
    },
    ru: {
      name: 'Лаборатория робототехники и IoT-инженерии',
      meetingSchedule: 'Пятница · 16:30',
      room: 'C-108 · Maker Lab',
      description:
        'Практический клуб по сборке устройств на Arduino, ESP32, сенсорных сетей и автономных роботов.',
    },
  },
  'clb-4': {
    en: {
      name: 'Eco-Campus & Student Volunteers',
      meetingSchedule: 'Saturday · 11:00',
      room: 'Student Center',
      description:
        'Freshman peer mentorship, charity drives, and campus sustainability campaigns.',
    },
    ru: {
      name: 'Эко-кампус и волонтёрское движение',
      meetingSchedule: 'Суббота · 11:00',
      room: 'Студенческий центр',
      description:
        'Организация благотворительных акций, наставничества для первокурсников и экологических инициатив.',
    },
  },
  'clb-5': {
    en: {
      name: 'Strategy & Chess Club',
      meetingSchedule: 'Wednesday · 18:00',
      room: 'Sports Complex · Room 1',
      description:
        'Weekly blitz tournaments, endgame study sessions, and inter-university team qualifiers.',
    },
    ru: {
      name: 'Клуб стратегии и шахмат',
      meetingSchedule: 'Среда · 18:00',
      room: 'Спорткомплекс · Каб. 1',
      description:
        'Еженедельные блиц-турниры, разборы партий и подготовка к межвузовским соревнованиям.',
    },
  },
};

export function localizeEventMeta(
  id: string,
  fallback: { title: string; location: string; organizer: string; description: string },
  lang: SlmsLang
): { title: string; location: string; organizer: string; description: string } {
  if (lang === 'uz') return fallback;
  return EVENT_I18N[id]?.[lang] ?? fallback;
}

export function localizeElectiveMeta(
  id: string,
  fallback: { title: string; track: string; description: string },
  lang: SlmsLang
): { title: string; track: string; description: string } {
  if (lang === 'uz') return fallback;
  return ELECTIVE_I18N[id]?.[lang] ?? fallback;
}

export function localizeClubMeta(
  id: string,
  fallback: { name: string; meetingSchedule: string; room: string; description: string },
  lang: SlmsLang
): { name: string; meetingSchedule: string; room: string; description: string } {
  if (lang === 'uz') return fallback;
  return CLUB_I18N[id]?.[lang] ?? fallback;
}
