import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAttendanceSummary,
  calculateGpaAndCredits,
  calculateSocialActivitySummary,
  computeCourseProgress,
  filterAssignments,
  scoreToUzbekGrade,
  validateAssignmentSubmission,
  validateLoginCredentials,
} from './slmsMetrics';
import { INITIAL_SLMS_SEED_DATA } from '../data/slmsSeed';
import {
  applyLocalAnswerQuiz,
  applyLocalElectiveAction,
  applyLocalEventAction,
  applyLocalSubmitAssignment,
  applyLocalToggleClub,
  applyLocalToggleModule,
  readLocalSlmsStore,
  resetStaticFallbackForTests,
  slmsLogin,
  type StorageLike,
} from './slmsClientApi';
import { SLMS_TEXT } from '../i18n/slmsTranslations';
import type {
  AssignmentItem,
  AttendanceRecord,
  ExtracurricularCourseItem,
  GradeRecord,
  SlmsModule,
  SocialEventItem,
  StudentClubItem,
} from '../types/slms';

test('scoreToUzbekGrade maps 100-point Uzbek credit scale accurately', () => {
  assert.deepEqual(scoreToUzbekGrade(92), {
    totalScore: 92,
    grade5: 5,
    letter: 'A',
    gpaPoints: 4.0,
    passed: true,
  });
  assert.deepEqual(scoreToUzbekGrade(78), {
    totalScore: 78,
    grade5: 4,
    letter: 'B',
    gpaPoints: 3.0,
    passed: true,
  });
  assert.deepEqual(scoreToUzbekGrade(60), {
    totalScore: 60,
    grade5: 3,
    letter: 'C',
    gpaPoints: 2.0,
    passed: true,
  });
  assert.deepEqual(scoreToUzbekGrade(45), {
    totalScore: 45,
    grade5: 2,
    letter: 'F',
    gpaPoints: 0.0,
    passed: false,
  });
});

test('calculateGpaAndCredits computes credit-weighted GPA and filters semesters', () => {
  const grades: GradeRecord[] = [
    {
      id: 'g1',
      semester: 1,
      courseCode: 'CS-101',
      courseTitle: 'Algoritmlar',
      credits: 6,
      currentScore: 28,
      midtermScore: 27,
      finalScore: 36, // 91 -> 4.0
      instructorName: 'Prof. A',
    },
    {
      id: 'g2',
      semester: 2,
      courseCode: 'CS-204',
      courseTitle: 'Tarmoq xavfsizligi',
      credits: 4,
      currentScore: 24,
      midtermScore: 24,
      finalScore: 30, // 78 -> 3.0
      instructorName: 'Muh. T',
    },
  ];

  const all = calculateGpaAndCredits(grades, 'all');
  assert.equal(all.totalCredits, 10);
  assert.equal(all.passedCredits, 10);
  assert.equal(all.gpa, 3.6);

  const sem2 = calculateGpaAndCredits(grades, 2);
  assert.equal(sem2.totalCredits, 4);
  assert.equal(sem2.gpa, 3.0);
});

test('calculateAttendanceSummary aggregates hours and flags 25%+ absence threshold', () => {
  const records: AttendanceRecord[] = [
    {
      id: 'a1',
      courseCode: 'CS-204',
      courseTitle: 'Tarmoq xavfsizligi',
      date: '2026-03-02',
      topic: 'Firewall',
      lessonType: 'Ma’ruza',
      hours: 2,
      status: 'Qatnashdi',
    },
    {
      id: 'a2',
      courseCode: 'CS-204',
      courseTitle: 'Tarmoq xavfsizligi',
      date: '2026-03-05',
      topic: 'IDS/IPS',
      lessonType: 'Laboratoriya',
      hours: 2,
      status: 'Sababsiz',
    },
  ];

  const summary = calculateAttendanceSummary(records);
  assert.equal(summary.totalHours, 4);
  assert.equal(summary.attendedHours, 2);
  assert.equal(summary.unexcusedHours, 2);
  assert.equal(summary.attendanceRate, 50);
  assert.equal(summary.perCourse[0].warning, true);
});

test('computeCourseProgress and filterAssignments work deterministically', () => {
  const modules: SlmsModule[] = [
    {
      id: 'm1',
      week: 1,
      title: '1-modul',
      type: 'Ma’ruza',
      durationMinutes: 80,
      summary: 'Kirish',
      keyConcepts: ['TCP/IP'],
      resourceName: 'm1.pdf',
      completed: true,
    },
    {
      id: 'm2',
      week: 2,
      title: '2-modul',
      type: 'Laboratoriya',
      durationMinutes: 80,
      summary: 'Amaliyot',
      keyConcepts: ['TLS'],
      resourceName: 'm2.pdf',
      completed: false,
    },
  ];
  assert.deepEqual(computeCourseProgress(modules), {
    completedCount: 1,
    totalCount: 2,
    percent: 50,
  });

  const assignments: AssignmentItem[] = [
    {
      id: 'as1',
      courseId: 'c1',
      courseCode: 'CS-204',
      courseTitle: 'Tarmoq xavfsizligi',
      title: 'Wireshark tahlili',
      description: 'PCAP faylni tekshiring',
      dueDate: '2026-04-12',
      maxScore: 15,
      status: 'Kutilmoqda',
    },
    {
      id: 'as2',
      courseId: 'c2',
      courseCode: 'SE-202',
      courseTitle: 'Dasturiy injiniring',
      title: 'REST API sxema',
      description: 'OpenAPI yozing',
      dueDate: '2026-04-02',
      maxScore: 20,
      status: 'Baholangan',
      earnedScore: 19,
    },
  ];

  assert.equal(filterAssignments(assignments, 'Kutilmoqda', '').length, 1);
  assert.equal(filterAssignments(assignments, 'Barchasi', 'wireshark').length, 1);
  assert.equal(filterAssignments(assignments, 'Baholangan', 'wireshark').length, 0);
});

test('validateLoginCredentials, validateAssignmentSubmission, and SLMS_TEXT support UZ/EN/RU cleanly', () => {
  for (const lang of ['uz', 'en', 'ru'] as const) {
    assert.ok(SLMS_TEXT[lang].brandName === 'UniCore');
    assert.ok(SLMS_TEXT[lang].nav.dashboard.length > 0);

    const badLogin = validateLoginCredentials(
      { mode: 'id', studentId: 'U', password: '12' },
      lang
    );
    assert.equal(badLogin.valid, false);
    assert.ok(badLogin.errors.studentId && badLogin.errors.password);

    const badSubmit = validateAssignmentSubmission(
      { submissionText: 'no', submissionUrl: '', fileName: '' },
      lang
    );
    assert.equal(badSubmit.valid, false);
    assert.ok(badSubmit.error);
  }

  assert.equal(
    validateLoginCredentials({ mode: 'id', studentId: 'UNI-2026-0418', password: 'demo2026' })
      .valid,
    true
  );
  assert.equal(
    validateAssignmentSubmission({
      submissionText: 'Wireshark yordamida DNS tunnel aniqlandi.',
      submissionUrl: 'https://github.com/azizbek/lab-pcap',
      fileName: 'hisobot.pdf',
    }).valid,
    true
  );
});

test('calculateSocialActivitySummary evaluates events, electives, and clubs with caps and tiers', () => {
  const events: SocialEventItem[] = [
    {
      id: 'e1',
      title: 'Hackathon',
      category: 'Xakaton',
      date: '2026-12-12',
      location: 'Hall',
      organizer: 'Hub',
      description: 'Desc',
      hours: 10,
      points: 20,
      registered: true,
      attended: true,
    },
    {
      id: 'e2',
      title: 'Seminar',
      category: 'Seminar',
      date: '2026-12-16',
      location: 'Room',
      organizer: 'Org',
      description: 'Desc',
      hours: 4,
      points: 15,
      registered: true,
      attended: false, // Registered only, not yet attended
    },
  ];

  const electives: ExtracurricularCourseItem[] = [
    {
      id: 'el1',
      code: 'EXT-1',
      title: 'AI Course',
      track: 'Tech',
      instructor: 'Prof',
      format: 'Online',
      weeklyHours: 4,
      maxPoints: 20,
      completedLessons: 5,
      totalLessons: 10, // 50% -> 10 pts
      description: 'Desc',
      enrolled: true,
    },
    {
      id: 'el2',
      code: 'EXT-2',
      title: 'English',
      track: 'Lang',
      instructor: 'Tutor',
      format: 'Campus',
      weeklyHours: 2,
      maxPoints: 10,
      completedLessons: 5,
      totalLessons: 5,
      description: 'Desc',
      enrolled: false, // Not enrolled -> 0 pts
    },
  ];

  const clubs: StudentClubItem[] = [
    {
      id: 'c1',
      name: 'Dev Club',
      category: 'Texnologiya',
      meetingSchedule: 'Thu 17:00',
      room: 'B-304',
      leadName: 'Sardor',
      description: 'Desc',
      memberCount: 30,
      points: 15,
      joined: true,
    },
    {
      id: 'c2',
      name: 'Chess',
      category: 'Sport',
      meetingSchedule: 'Wed 18:00',
      room: 'Hall 1',
      leadName: 'Bobur',
      description: 'Desc',
      memberCount: 20,
      points: 20,
      joined: true, // raw = 35 -> capped at 25
    },
  ];

  const summary = calculateSocialActivitySummary(events, electives, clubs);
  assert.equal(summary.eventsPoints, 20);
  assert.equal(summary.electivesPoints, 10);
  assert.equal(summary.clubsPoints, 25); // capped at 25
  assert.equal(summary.totalScore, 55);
  assert.equal(summary.tier, 'moderate');
  assert.equal(summary.attendedEventsCount, 1);
  assert.equal(summary.registeredEventsCount, 1);
  assert.equal(summary.enrolledElectivesCount, 1);
  assert.equal(summary.joinedClubsCount, 2);

  for (const lang of ['uz', 'en', 'ru'] as const) {
    assert.ok(SLMS_TEXT[lang].nav.activity.length > 0);
    assert.ok(SLMS_TEXT[lang].activity.tabs.clubs.length > 0);
    assert.ok(SLMS_TEXT[lang].activity.tiers.exemplary.length > 0);
  }
});

test('static GitHub Pages store works offline with relative assets and persistent mutations', () => {
  assert.ok(INITIAL_SLMS_SEED_DATA.student.photoUrl.startsWith('./src/assets/images/'));
  for (const course of INITIAL_SLMS_SEED_DATA.courses) {
    assert.ok(course.instructorPhotoUrl.startsWith('./src/assets/images/'));
  }

  const mem = new Map<string, string>();
  const mockStorage: StorageLike = {
    getItem: (k) => mem.get(k) ?? null,
    setItem: (k, v) => {
      mem.set(k, v);
    },
  };

  const store = readLocalSlmsStore(mockStorage);
  const modBefore = store.courses[0].modules[2].completed;
  applyLocalToggleModule(store, 'crs-netsec', 'mod-net-3');
  assert.equal(store.courses[0].modules[2].completed, !modBefore);

  applyLocalAnswerQuiz(store, 'crs-algo', 'mod-alg-2', 0);
  assert.equal(store.courses[1].modules[1].completed, true);

  applyLocalSubmitAssignment(store, 'asg-1', {
    submissionText: 'Suricata qoidalari test qilindi.',
    submissionUrl: 'https://github.com/azizbek-dev/suricata-lab',
    fileName: 'suricata.pdf',
    lang: 'uz',
  });
  assert.equal(store.assignments[0].status, 'Topshirilgan');

  applyLocalEventAction(store, 'evt-1', 'checkin');
  assert.equal(store.events[0].attended, true);

  const prevLessons = store.electives[0].completedLessons;
  applyLocalElectiveAction(store, 'elc-1', 'advance');
  assert.equal(store.electives[0].completedLessons, prevLessons + 1);

  const prevMembers = store.clubs[2].memberCount;
  applyLocalToggleClub(store, 'clb-3');
  assert.equal(store.clubs[2].joined, true);
  assert.equal(store.clubs[2].memberCount, prevMembers + 1);
});

test('slmsLogin falls back to local store on 200 HTML SPA fallback, 405, 502, or network error', async () => {
  const mem = new Map<string, string>();
  const mockStorage: StorageLike = {
    getItem: (k) => mem.get(k) ?? null,
    setItem: (k, v) => {
      mem.set(k, v);
    },
  };

  // Case 1: 200 OK text/html (SPA fallback on custom domain)
  resetStaticFallbackForTests();
  const resHtml = await slmsLogin(
    { mode: 'id', studentId: 'UNI-2026-0418', password: 'demo2026', lang: 'uz' },
    mockStorage,
    (async () =>
      new Response('<!doctype html><html></html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      })) as typeof fetch
  );
  assert.equal(resHtml.student.studentCode, 'UNI-2026-0418');

  // Case 2: 405 Method Not Allowed (GitHub Pages POST)
  resetStaticFallbackForTests();
  const res405 = await slmsLogin(
    { demo: true, lang: 'uz' },
    mockStorage,
    (async () =>
      new Response('Method Not Allowed', {
        status: 405,
        headers: { 'content-type': 'text/html' },
      })) as typeof fetch
  );
  assert.equal(res405.student.studentCode, 'UNI-2026-0418');

  // Case 3: 502 JSON error from reverse proxy
  resetStaticFallbackForTests();
  const res502 = await slmsLogin(
    { mode: 'hemis', hemisCode: '394241100418', lang: 'uz' },
    mockStorage,
    (async () =>
      new Response(JSON.stringify({ error: 'Bad Gateway' }), {
        status: 502,
        headers: { 'content-type': 'application/json' },
      })) as typeof fetch
  );
  assert.equal(res502.student.hemisId, '394241100418');

  // Case 4: Network TypeError
  resetStaticFallbackForTests();
  const resNet = await slmsLogin(
    { demo: true, lang: 'uz' },
    mockStorage,
    (async () => {
      throw new TypeError('Failed to fetch');
    }) as typeof fetch
  );
  assert.equal(resNet.student.studentCode, 'UNI-2026-0418');

  // Case 5: Real 400 validation error from live server still throws
  resetStaticFallbackForTests();
  await assert.rejects(
    () =>
      slmsLogin(
        { mode: 'id', studentId: 'X', password: '1', lang: 'uz' },
        mockStorage,
        (async () =>
          new Response(JSON.stringify({ error: 'Kirish ma’lumotlarini tekshiring.' }), {
            status: 400,
            headers: { 'content-type': 'application/json' },
          })) as typeof fetch
      ),
    /Kirish ma’lumotlarini tekshiring/
  );
});
