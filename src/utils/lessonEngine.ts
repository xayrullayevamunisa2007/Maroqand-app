import type { AvatarLesson, LessonStep, TeachingTone } from '../types/ustoz.ts';

export function estimateStepDurationSeconds(script: string): number {
  const words = script
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  if (words === 0) return 15;
  const rawSeconds = Math.round(words / 2.1);
  return Math.max(18, Math.min(120, rawSeconds));
}

export function estimateTraditionalFilmingMinutes(steps: Pick<LessonStep, 'durationSeconds'>[]): number {
  const count = Math.max(1, steps.length);
  // Real studio filming includes lighting/camera setup (25m) + ~32m per concept (retakes, screen recording, editing)
  return 25 + count * 32;
}

export function calculateTimeSavedMetrics(lessons: AvatarLesson[]): {
  totalTraditionalMinutes: number;
  totalAiMinutes: number;
  minutesSaved: number;
  hoursSavedLabel: string;
  efficiencyRatio: number;
  totalHandRaises: number;
} {
  let totalTraditionalMinutes = 0;
  let totalAiSeconds = 0;
  let totalHandRaises = 0;

  for (const lesson of lessons) {
    totalTraditionalMinutes += lesson.traditionalFilmingMinutes;
    totalAiSeconds += lesson.aiGenerationSeconds;
    totalHandRaises += lesson.handRaises.length;
  }

  const totalAiMinutes = Math.max(1, Math.round(totalAiSeconds / 60));
  const minutesSaved = Math.max(0, totalTraditionalMinutes - totalAiMinutes);
  const hours = Math.floor(minutesSaved / 60);
  const remMins = minutesSaved % 60;
  const hoursSavedLabel =
    hours > 0 ? `${hours} soat ${remMins} daq` : `${minutesSaved} daq`;
  const efficiencyRatio =
    totalAiMinutes > 0 ? Math.max(1, Math.round(totalTraditionalMinutes / totalAiMinutes)) : 1;

  return {
    totalTraditionalMinutes,
    totalAiMinutes,
    minutesSaved,
    hoursSavedLabel,
    efficiencyRatio,
    totalHandRaises,
  };
}

export function calculateLessonMastery(
  steps: LessonStep[],
  answeredMap: Record<string, number>
): {
  totalQuizzes: number;
  answeredCount: number;
  correctCount: number;
  masteryPercent: number;
} {
  const quizSteps = steps.filter((s) => Boolean(s.checkpointQuestion));
  let answeredCount = 0;
  let correctCount = 0;

  for (const step of quizSteps) {
    const selected = answeredMap[step.id];
    if (typeof selected === 'number' && step.checkpointQuestion) {
      answeredCount += 1;
      if (selected === step.checkpointQuestion.correctIndex) {
        correctCount += 1;
      }
    }
  }

  const totalQuizzes = quizSteps.length;
  const masteryPercent =
    totalQuizzes > 0 ? Math.round((correctCount / totalQuizzes) * 100) : 100;

  return {
    totalQuizzes,
    answeredCount,
    correctCount,
    masteryPercent,
  };
}

export function getStepHotspotRanking(lesson: AvatarLesson): LessonStep[] {
  return [...lesson.steps].sort((a, b) => b.hotspotQuestionCount - a.hotspotQuestionCount);
}

export function splitSpeechIntoCaptions(script: string): string[] {
  const cleaned = script.trim().replace(/\s+/g, ' ');
  if (!cleaned) return [];
  const rawParts = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return rawParts.length > 0 ? rawParts : [cleaned];
}

export interface TeacherStudioValidationInput {
  title: string;
  subject: string;
  sourceNotes: string;
  avatarId: string;
  teachingTone: TeachingTone | string;
}

export function validateTeacherStudioInput(input: TeacherStudioValidationInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (input.title.trim().length < 4) {
    errors.title = 'Dars mavzusi kamida 4 ta belgidan iborat bo‘lishi kerak.';
  }
  if (input.subject.trim().length < 2) {
    errors.subject = 'Fan nomini kiriting (masalan: Algoritmlar, Fizika).';
  }
  if (input.sourceNotes.trim().length < 30) {
    errors.sourceNotes =
      'Dars bosqichlarini tuzish uchun kamida 30 ta belgilik konspekt yoki reja kiriting.';
  }
  if (!input.avatarId.trim()) {
    errors.avatarId = 'O‘qituvchi avatarini tanlang.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateHandRaiseInput(input: {
  studentName: string;
  question: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (input.studentName.trim().length < 2) {
    errors.studentName = 'Ismingizni kiriting.';
  }
  if (input.question.trim().length < 5) {
    errors.question = 'Savolingiz kamida 5 ta belgidan iborat bo‘lsin.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
