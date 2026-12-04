import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAttendanceSummary,
  calculateGpaAndCredits,
  computeCourseProgress,
  filterAssignments,
  scoreToUzbekGrade,
  validateAssignmentSubmission,
  validateLoginCredentials,
} from './slmsMetrics';
import { SLMS_TEXT } from '../i18n/slmsTranslations';
import type { AssignmentItem, AttendanceRecord, GradeRecord, SlmsModule } from '../types/slms';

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
