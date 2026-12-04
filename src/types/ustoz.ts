export type GeminiVoiceName = 'Charon' | 'Kore' | 'Puck' | 'Fenrir' | 'Zephyr';

export type TeachingTone =
  | 'Mantiqiy va qat’iy'
  | 'Sodda va misollar bilan'
  | 'Imtihon va amaliyotga yo‘naltirilgan';

export type LessonLevel = 'Boshlang‘ich' | 'O‘rta' | 'Pro / Universitet';

export type WhiteboardVisualType = 'formula' | 'code' | 'diagram' | 'comparison';

export interface AvatarTwin {
  id: string;
  name: string;
  role: string;
  voiceName: GeminiVoiceName;
  teachingTone: TeachingTone;
  avatarImageUrl: string;
  bio: string;
  languages: string[];
  filmingSpeedMultiplier: number;
}

export interface CheckpointQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonStep {
  id: string;
  index: number;
  title: string;
  durationSeconds: number;
  spokenScript: string;
  whiteboardType: WhiteboardVisualType;
  whiteboardTitle: string;
  whiteboardLines: string[];
  formulaExpression?: string;
  checkpointQuestion?: CheckpointQuiz;
  hotspotQuestionCount: number;
}

export interface HandRaiseLog {
  id: string;
  lessonId: string;
  stepId: string;
  stepTitle: string;
  studentName: string;
  question: string;
  avatarAnswer: string;
  whiteboardSnippet: string;
  createdAt: string;
}

export interface AvatarLesson {
  id: string;
  title: string;
  subject: string;
  level: LessonLevel;
  avatarId: string;
  customAvatarName?: string;
  customAvatarUrl?: string;
  teachingTone: TeachingTone;
  version: number;
  traditionalFilmingMinutes: number;
  aiGenerationSeconds: number;
  sourceNotes: string;
  steps: LessonStep[];
  handRaises: HandRaiseLog[];
  createdAt: string;
  updatedAt: string;
}

export interface UstozBootstrapResponse {
  avatars: AvatarTwin[];
  lessons: AvatarLesson[];
  metrics: {
    totalTraditionalMinutes: number;
    totalAiMinutes: number;
    minutesSaved: number;
    hoursSavedLabel: string;
    efficiencyRatio: number;
    totalHandRaises: number;
  };
}
