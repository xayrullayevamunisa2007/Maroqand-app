import type {
  AssignmentItem,
  AssignmentStatus,
  AttendanceRecord,
  ExtracurricularCourseItem,
  GradeRecord,
  SlmsModule,
  SocialActivityTierKey,
  SocialEventItem,
  StudentClubItem,
} from '../types/slms';
import type { SlmsLang } from '../i18n/slmsTranslations';

export interface UzbekGradeScale {
  totalScore: number;
  grade5: 5 | 4 | 3 | 2;
  letter: 'A' | 'B' | 'C' | 'F';
  gpaPoints: number;
  passed: boolean;
}

export function scoreToUzbekGrade(totalScore: number): UzbekGradeScale {
  const clamped = Math.max(0, Math.min(100, Math.round(totalScore)));
  if (clamped >= 86) {
    return { totalScore: clamped, grade5: 5, letter: 'A', gpaPoints: 4.0, passed: true };
  }
  if (clamped >= 71) {
    return { totalScore: clamped, grade5: 4, letter: 'B', gpaPoints: 3.0, passed: true };
  }
  if (clamped >= 56) {
    return { totalScore: clamped, grade5: 3, letter: 'C', gpaPoints: 2.0, passed: true };
  }
  return { totalScore: clamped, grade5: 2, letter: 'F', gpaPoints: 0.0, passed: false };
}

export interface GpaSummary {
  gpa: number;
  totalCredits: number;
  passedCredits: number;
  averagePercent: number;
  subjectCount: number;
}

export function calculateGpaAndCredits(
  grades: GradeRecord[],
  semesterFilter: 'all' | 1 | 2 = 'all'
): GpaSummary {
  const filtered =
    semesterFilter === 'all' ? grades : grades.filter((g) => g.semester === semesterFilter);

  if (filtered.length === 0) {
    return {
      gpa: 0,
      totalCredits: 0,
      passedCredits: 0,
      averagePercent: 0,
      subjectCount: 0,
    };
  }

  let totalCredits = 0;
  let passedCredits = 0;
  let weightedPoints = 0;
  let scoreSum = 0;

  for (const item of filtered) {
    const total = item.currentScore + item.midtermScore + item.finalScore;
    const scale = scoreToUzbekGrade(total);
    totalCredits += item.credits;
    if (scale.passed) {
      passedCredits += item.credits;
    }
    weightedPoints += scale.gpaPoints * item.credits;
    scoreSum += scale.totalScore;
  }

  return {
    gpa: totalCredits > 0 ? Number((weightedPoints / totalCredits).toFixed(2)) : 0,
    totalCredits,
    passedCredits,
    averagePercent: Math.round(scoreSum / filtered.length),
    subjectCount: filtered.length,
  };
}

export interface CourseAttendanceBreakdown {
  courseCode: string;
  courseTitle: string;
  totalHours: number;
  attendedHours: number;
  excusedHours: number;
  unexcusedHours: number;
  attendanceRate: number;
  missedPercent: number;
  warning: boolean;
}

export interface AttendanceSummary {
  totalHours: number;
  attendedHours: number;
  excusedHours: number;
  unexcusedHours: number;
  attendanceRate: number;
  perCourse: CourseAttendanceBreakdown[];
}

export function calculateAttendanceSummary(records: AttendanceRecord[]): AttendanceSummary {
  if (records.length === 0) {
    return {
      totalHours: 0,
      attendedHours: 0,
      excusedHours: 0,
      unexcusedHours: 0,
      attendanceRate: 100,
      perCourse: [],
    };
  }

  let totalHours = 0;
  let attendedHours = 0;
  let excusedHours = 0;
  let unexcusedHours = 0;

  const byCourse = new Map<
    string,
    {
      courseCode: string;
      courseTitle: string;
      totalHours: number;
      attendedHours: number;
      excusedHours: number;
      unexcusedHours: number;
    }
  >();

  for (const r of records) {
    totalHours += r.hours;
    if (r.status === 'Qatnashdi') attendedHours += r.hours;
    else if (r.status === 'Sababli') excusedHours += r.hours;
    else unexcusedHours += r.hours;

    const current = byCourse.get(r.courseCode) ?? {
      courseCode: r.courseCode,
      courseTitle: r.courseTitle,
      totalHours: 0,
      attendedHours: 0,
      excusedHours: 0,
      unexcusedHours: 0,
    };

    current.totalHours += r.hours;
    if (r.status === 'Qatnashdi') current.attendedHours += r.hours;
    else if (r.status === 'Sababli') current.excusedHours += r.hours;
    else current.unexcusedHours += r.hours;

    byCourse.set(r.courseCode, current);
  }

  const perCourse: CourseAttendanceBreakdown[] = Array.from(byCourse.values()).map((c) => {
    const attendanceRate =
      c.totalHours > 0 ? Math.round((c.attendedHours / c.totalHours) * 100) : 100;
    const missedPercent =
      c.totalHours > 0
        ? Math.round(((c.excusedHours + c.unexcusedHours) / c.totalHours) * 100)
        : 0;
    return {
      ...c,
      attendanceRate,
      missedPercent,
      warning: missedPercent >= 25,
    };
  });

  return {
    totalHours,
    attendedHours,
    excusedHours,
    unexcusedHours,
    attendanceRate: totalHours > 0 ? Math.round((attendedHours / totalHours) * 100) : 100,
    perCourse,
  };
}

export function computeCourseProgress(modules: SlmsModule[]): {
  completedCount: number;
  totalCount: number;
  percent: number;
} {
  if (modules.length === 0) {
    return { completedCount: 0, totalCount: 0, percent: 0 };
  }
  const completedCount = modules.filter((m) => m.completed).length;
  return {
    completedCount,
    totalCount: modules.length,
    percent: Math.round((completedCount / modules.length) * 100),
  };
}

export function filterAssignments(
  assignments: AssignmentItem[],
  statusFilter: 'Barchasi' | AssignmentStatus,
  searchQuery: string
): AssignmentItem[] {
  const q = searchQuery.trim().toLowerCase();
  return assignments.filter((item) => {
    const matchesStatus = statusFilter === 'Barchasi' || item.status === statusFilter;
    const matchesQuery =
      q.length === 0 ||
      item.title.toLowerCase().includes(q) ||
      item.courseTitle.toLowerCase().includes(q) ||
      item.courseCode.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });
}

const VALIDATION_COPY: Record<
  SlmsLang,
  {
    studentId: string;
    password: string;
    hemisCode: string;
    submissionEmpty: string;
    submissionUrl: string;
  }
> = {
  uz: {
    studentId: 'Talaba ID raqamini kiriting (masalan: UNI-2026-0418).',
    password: 'Parol kamida 4 ta belgidan iborat bo‘lishi kerak.',
    hemisCode: 'HEMIS ID raqamini kiriting (masalan: 394241100418).',
    submissionEmpty: 'Kamida qisqa javob matni (8+ belgi), havola yoki fayl biriktiring.',
    submissionUrl: 'Havola http:// yoki https:// bilan boshlanishi kerak.',
  },
  en: {
    studentId: 'Enter a valid Student ID (e.g. UNI-2026-0418).',
    password: 'Password must be at least 4 characters long.',
    hemisCode: 'Enter your HEMIS Student ID (e.g. 394241100418).',
    submissionEmpty: 'Provide a short note (8+ chars), project URL, or file attachment.',
    submissionUrl: 'Project URL must start with http:// or https://.',
  },
  ru: {
    studentId: 'Введите ID студента (например: UNI-2026-0418).',
    password: 'Пароль должен содержать минимум 4 символа.',
    hemisCode: 'Введите HEMIS ID студента (например: 394241100418).',
    submissionEmpty: 'Добавьте описание (от 8 символов), ссылку на проект или файл.',
    submissionUrl: 'Ссылка должна начинаться с http:// или https://.',
  },
};

export function validateLoginCredentials(
  input: {
    mode: 'id' | 'hemis';
    studentId: string;
    password: string;
    hemisCode?: string;
  },
  lang: SlmsLang = 'uz'
): { valid: boolean; errors: Record<string, string> } {
  const copy = VALIDATION_COPY[lang] ?? VALIDATION_COPY.uz;
  const errors: Record<string, string> = {};
  if (input.mode === 'id') {
    if (input.studentId.trim().length < 4) {
      errors.studentId = copy.studentId;
    }
    if (input.password.trim().length < 4) {
      errors.password = copy.password;
    }
  } else {
    if ((input.hemisCode ?? '').trim().length < 5) {
      errors.hemisCode = copy.hemisCode;
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateAssignmentSubmission(
  input: {
    submissionText: string;
    submissionUrl: string;
    fileName: string;
  },
  lang: SlmsLang = 'uz'
): { valid: boolean; error?: string } {
  const copy = VALIDATION_COPY[lang] ?? VALIDATION_COPY.uz;
  const hasText = input.submissionText.trim().length >= 8;
  const hasUrl = input.submissionUrl.trim().length >= 8;
  const hasFile = input.fileName.trim().length >= 3;

  if (!hasText && !hasUrl && !hasFile) {
    return {
      valid: false,
      error: copy.submissionEmpty,
    };
  }
  if (hasUrl && !/^https?:\/\//i.test(input.submissionUrl.trim())) {
    return {
      valid: false,
      error: copy.submissionUrl,
    };
  }
  return { valid: true };
}

export interface SocialActivitySummary {
  totalScore: number;       // 0..100 overall index
  maxScore: 100;
  eventsPoints: number;     // max 45
  eventsCap: 45;
  electivesPoints: number;  // max 30
  electivesCap: 30;
  clubsPoints: number;      // max 25
  clubsCap: 25;
  attendedEventsCount: number;
  registeredEventsCount: number;
  enrolledElectivesCount: number;
  joinedClubsCount: number;
  totalHours: number;
  tier: SocialActivityTierKey;
}

export function calculateSocialActivitySummary(
  events: SocialEventItem[],
  electives: ExtracurricularCourseItem[],
  clubs: StudentClubItem[]
): SocialActivitySummary {
  const rawEventPts = events
    .filter((e) => e.attended)
    .reduce((sum, e) => sum + e.points, 0);

  const rawElectivePts = electives
    .filter((c) => c.enrolled && c.totalLessons > 0)
    .reduce((sum, c) => {
      const ratio = Math.max(0, Math.min(1, c.completedLessons / c.totalLessons));
      return sum + Math.round(ratio * c.maxPoints);
    }, 0);

  const rawClubPts = clubs
    .filter((club) => club.joined)
    .reduce((sum, club) => sum + club.points, 0);

  const eventsPoints = Math.min(45, rawEventPts);
  const electivesPoints = Math.min(30, rawElectivePts);
  const clubsPoints = Math.min(25, rawClubPts);
  const totalScore = Math.min(100, eventsPoints + electivesPoints + clubsPoints);

  let tier: SocialActivityTierKey = 'starter';
  if (totalScore >= 85) tier = 'exemplary';
  else if (totalScore >= 65) tier = 'active';
  else if (totalScore >= 40) tier = 'moderate';

  const eventHours = events
    .filter((e) => e.attended)
    .reduce((sum, e) => sum + e.hours, 0);
  const electiveHours = electives
    .filter((c) => c.enrolled)
    .reduce((sum, c) => sum + c.completedLessons * 2, 0);
  const clubHours = clubs.filter((c) => c.joined).length * 4;

  return {
    totalScore,
    maxScore: 100,
    eventsPoints,
    eventsCap: 45,
    electivesPoints,
    electivesCap: 30,
    clubsPoints,
    clubsCap: 25,
    attendedEventsCount: events.filter((e) => e.attended).length,
    registeredEventsCount: events.filter((e) => e.registered && !e.attended).length,
    enrolledElectivesCount: electives.filter((c) => c.enrolled).length,
    joinedClubsCount: clubs.filter((c) => c.joined).length,
    totalHours: eventHours + electiveHours + clubHours,
    tier,
  };
}
