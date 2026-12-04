import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLessonMastery,
  calculateTimeSavedMetrics,
  estimateStepDurationSeconds,
  estimateTraditionalFilmingMinutes,
  getStepHotspotRanking,
  splitSpeechIntoCaptions,
  validateHandRaiseInput,
  validateTeacherStudioInput,
} from './lessonEngine';
import type { AvatarLesson } from '../types/ustoz';

test('estimateStepDurationSeconds scales realistically with Uzbek word count and clamps bounds', () => {
  assert.equal(estimateStepDurationSeconds(''), 15);
  assert.equal(estimateStepDurationSeconds('Qisqa gap.'), 18);
  const longText = new Array(84).fill('algoritm').join(' ');
  assert.equal(estimateStepDurationSeconds(longText), 40);
});

test('calculateTimeSavedMetrics accurately sums traditional filming hours vs AI seconds', () => {
  const lessons: AvatarLesson[] = [
    {
      id: 'l1',
      title: 'Rekursiya',
      subject: 'Informatika',
      level: 'O‘rta',
      avatarId: 'av-1',
      teachingTone: 'Mantiqiy va qat’iy',
      version: 1,
      traditionalFilmingMinutes: 155,
      aiGenerationSeconds: 45,
      sourceNotes: 'test notes',
      steps: [],
      handRaises: [
        {
          id: 'h1',
          lessonId: 'l1',
          stepId: 's1',
          stepTitle: 'Base case',
          studentName: 'Ali',
          question: 'Nega base case kerak?',
          avatarAnswer: 'Cheksiz sikldan qochish uchun.',
          whiteboardSnippet: 'if (n <= 1) return 1;',
          createdAt: '2026-12-03T00:00:00Z',
        },
      ],
      createdAt: '2026-12-03T00:00:00Z',
      updatedAt: '2026-12-03T00:00:00Z',
    },
    {
      id: 'l2',
      title: 'Optika',
      subject: 'Fizika',
      level: 'O‘rta',
      avatarId: 'av-2',
      teachingTone: 'Sodda va misollar bilan',
      version: 1,
      traditionalFilmingMinutes: 120,
      aiGenerationSeconds: 75,
      sourceNotes: 'test notes 2',
      steps: [],
      handRaises: [],
      createdAt: '2026-12-03T00:00:00Z',
      updatedAt: '2026-12-03T00:00:00Z',
    },
  ];

  const metrics = calculateTimeSavedMetrics(lessons);
  assert.equal(metrics.totalTraditionalMinutes, 275);
  assert.equal(metrics.totalAiMinutes, 2);
  assert.equal(metrics.minutesSaved, 273);
  assert.equal(metrics.hoursSavedLabel, '4 soat 33 daq');
  assert.equal(metrics.totalHandRaises, 1);
});

test('calculateLessonMastery computes quiz completion and correct percentage', () => {
  const steps = [
    {
      id: 's1',
      index: 0,
      title: 'Kirish',
      durationSeconds: 30,
      spokenScript: 'Salom',
      whiteboardType: 'formula' as const,
      whiteboardTitle: 'Formula',
      whiteboardLines: ['a + b = c'],
      hotspotQuestionCount: 1,
      checkpointQuestion: {
        question: 'Q1?',
        options: ['A', 'B', 'C'],
        correctIndex: 1,
        explanation: 'B to‘g‘ri',
      },
    },
    {
      id: 's2',
      index: 1,
      title: 'Amaliyot',
      durationSeconds: 40,
      spokenScript: 'Davom etamiz',
      whiteboardType: 'code' as const,
      whiteboardTitle: 'Kod',
      whiteboardLines: ['return n;'],
      hotspotQuestionCount: 4,
      checkpointQuestion: {
        question: 'Q2?',
        options: ['X', 'Y'],
        correctIndex: 0,
        explanation: 'X to‘g‘ri',
      },
    },
  ];

  const half = calculateLessonMastery(steps, { s1: 1, s2: 1 });
  assert.equal(half.totalQuizzes, 2);
  assert.equal(half.answeredCount, 2);
  assert.equal(half.correctCount, 1);
  assert.equal(half.masteryPercent, 50);

  const ranked = getStepHotspotRanking({
    id: 'l1',
    title: 'T',
    subject: 'S',
    level: 'O‘rta',
    avatarId: 'av-1',
    teachingTone: 'Mantiqiy va qat’iy',
    version: 1,
    traditionalFilmingMinutes: estimateTraditionalFilmingMinutes(steps),
    aiGenerationSeconds: 30,
    sourceNotes: 'notes',
    steps,
    handRaises: [],
    createdAt: '',
    updatedAt: '',
  });
  assert.equal(ranked[0].id, 's2');
});

test('splitSpeechIntoCaptions and validators enforce clean Uzbek requirements', () => {
  const captions = splitSpeechIntoCaptions(
    'Bugun rekursiyani ko‘ramiz. Birinchi qoida: to‘xtash sharti! Ikkinchisi esa qadam.'
  );
  assert.equal(captions.length, 3);

  const badStudio = validateTeacherStudioInput({
    title: 'AI',
    subject: '',
    sourceNotes: 'qisqa',
    avatarId: '',
    teachingTone: 'Mantiqiy va qat’iy',
  });
  assert.equal(badStudio.valid, false);
  assert.ok(badStudio.errors.title);
  assert.ok(badStudio.errors.subject);
  assert.ok(badStudio.errors.sourceNotes);
  assert.ok(badStudio.errors.avatarId);

  const badHand = validateHandRaiseInput({ studentName: 'A', question: 'Nega' });
  assert.equal(badHand.valid, false);
  assert.ok(badHand.errors.studentName);
  assert.ok(badHand.errors.question);
});
