export type TeacherEmotion =
  | 'neutral'
  | 'welcoming'
  | 'explaining'
  | 'emphasizing'
  | 'thinking'
  | 'encouraging';

export type TeacherRigId = 'alisher' | 'malika' | 'timur';

export interface TeacherRigAppearance {
  rigId: TeacherRigId;
  gender: 'male' | 'female';
  accentColor: string;
}

export interface TeacherPosePhotos {
  neutral: string;
  welcoming: string;
  explaining: string;
  emphasizing: string;
  thinking: string;
  encouraging: string;
}

export interface EmotionInferenceInput {
  caption: string;
  isPlaying: boolean;
  audioSpeaking: boolean;
  isThinkingAnswer: boolean;
  justAnsweredQuizCorrectly: boolean;
  justAskedQuestion: boolean;
  manualOverride?: TeacherEmotion | 'auto';
}

export interface RealMotionTransform {
  translateX: number;
  translateY: number;
  rotateDeg: number;
  scale: number;
  speakingPulse: number;
}

export const EMOTION_LABELS_UZ: Record<TeacherEmotion, string> = {
  neutral: 'TAYYOR HOLAT',
  welcoming: 'SALOMLASHMOQDA',
  explaining: 'JONLI TUSHUNTIRMOQDA',
  emphasizing: 'MUHIM QOIDAGA URG‘U',
  thinking: 'SAVOL USTIDA O‘YLAMOQDA',
  encouraging: 'MA’QULLAB TABASSUM QILMOQDA',
};

export function getTeacherRigAppearance(avatarId: string): TeacherRigAppearance {
  if (avatarId.includes('malika')) {
    return {
      rigId: 'malika',
      gender: 'female',
      accentColor: '#38BDF8',
    };
  }

  if (avatarId.includes('timur')) {
    return {
      rigId: 'timur',
      gender: 'male',
      accentColor: '#38BDF8',
    };
  }

  return {
    rigId: 'alisher',
    gender: 'male',
    accentColor: '#0284C7',
  };
}

export function getTeacherPosePhotos(
  avatarId: string,
  basePhotoUrl?: string,
  customPhotoUrl?: string
): TeacherPosePhotos {
  if (customPhotoUrl) {
    return {
      neutral: customPhotoUrl,
      welcoming: customPhotoUrl,
      explaining: customPhotoUrl,
      emphasizing: customPhotoUrl,
      thinking: customPhotoUrl,
      encouraging: customPhotoUrl,
    };
  }

  if (avatarId.includes('malika')) {
    const base = basePhotoUrl || '/src/assets/images/avatar_dr_malika_1796303551840.jpg';
    const explaining = '/src/assets/images/malika_explaining_gesture_1796310365969.jpg';
    const thinking = '/src/assets/images/malika_thinking_pose_1796310366068.jpg';
    return {
      neutral: base,
      welcoming: base,
      explaining,
      emphasizing: explaining,
      thinking,
      encouraging: base,
    };
  }

  if (avatarId.includes('timur')) {
    const base = basePhotoUrl || '/src/assets/images/avatar_eng_timur_1796303553680.jpg';
    const explaining = '/src/assets/images/timur_explaining_gesture_1796310367540.jpg';
    return {
      neutral: base,
      welcoming: base,
      explaining,
      emphasizing: explaining,
      thinking: base,
      encouraging: base,
    };
  }

  const base = basePhotoUrl || '/src/assets/images/avatar_prof_alisher_1796303551947.jpg';
  return {
    neutral: base,
    welcoming: base,
    explaining: '/src/assets/images/alisher_explaining_gesture_1796310365914.jpg',
    emphasizing: '/src/assets/images/alisher_emphasizing_point_1796310365605.jpg',
    thinking: '/src/assets/images/alisher_thinking_pose_1796310365876.jpg',
    encouraging: base,
  };
}

export function inferTeacherEmotion(input: EmotionInferenceInput): TeacherEmotion {
  if (input.manualOverride && input.manualOverride !== 'auto') {
    return input.manualOverride;
  }

  if (input.isThinkingAnswer) {
    return 'thinking';
  }

  if (input.justAnsweredQuizCorrectly) {
    return 'encouraging';
  }

  const text = input.caption.toLowerCase();

  if (input.justAskedQuestion) {
    return 'explaining';
  }

  if (
    text.includes('assalomu') ||
    text.includes('xush kelibsiz') ||
    text.includes('salom') ||
    text.includes('bugun ')
  ) {
    return input.isPlaying || input.audioSpeaking ? 'explaining' : 'welcoming';
  }

  if (
    text.includes('?') ||
    text.includes('nega') ||
    text.includes('qanday') ||
    text.includes('nima sodir') ||
    text.includes('tasavvur')
  ) {
    return 'thinking';
  }

  if (
    text.includes('!') ||
    text.includes('shart') ||
    text.includes('muhim') ||
    text.includes('xato') ||
    text.includes('qulaydi') ||
    text.includes('hech qachon') ||
    text.includes('asosiy') ||
    text.includes('xavfsiz')
  ) {
    return 'emphasizing';
  }

  if (
    text.includes('ajoyib') ||
    text.includes('to‘g‘ri') ||
    text.includes('o‘rinli') ||
    text.includes('barakalla') ||
    text.includes('muvaffaqiyat')
  ) {
    return 'encouraging';
  }

  if (input.isPlaying || input.audioSpeaking) {
    return 'explaining';
  }

  return 'neutral';
}

export function computeRealHumanMotion(params: {
  timeSec: number;
  emotion: TeacherEmotion;
  isSpeaking: boolean;
  audioEnergy: number;
  reducedMotion?: boolean;
}): RealMotionTransform {
  const { timeSec, emotion, isSpeaking, audioEnergy, reducedMotion = false } = params;

  if (reducedMotion) {
    return {
      translateX: 0,
      translateY: 0,
      rotateDeg: 0,
      scale: emotion === 'emphasizing' ? 1.04 : 1.01,
      speakingPulse: isSpeaking ? 0.5 : 0,
    };
  }

  // Organic breathing cycle + speech-synced nodding/cadence
  const breathY = 2.4 * Math.sin(timeSec * 1.65);
  const idleSwayX = 1.6 * Math.sin(timeSec * 0.72);
  const syllableWave =
    0.5 +
    0.32 * Math.sin(timeSec * 9.8) +
    0.18 * Math.cos(timeSec * 15.2);
  const activeEnergy = isSpeaking
    ? Math.max(0.25, Math.min(1, audioEnergy > 0.04 ? audioEnergy * 1.15 : syllableWave * 0.8))
    : 0;

  let baseScale = 1.03;
  let targetTilt = 0.55 * Math.sin(timeSec * 0.85);
  let targetY = breathY;
  let targetX = idleSwayX;

  if (emotion === 'emphasizing') {
    baseScale = 1.075 + activeEnergy * 0.015;
    targetTilt = isSpeaking ? 1.1 * Math.sin(timeSec * 4.4) : -0.4;
    targetY = breathY + (isSpeaking ? 2.2 * Math.sin(timeSec * 5.2) : -2);
  } else if (emotion === 'explaining') {
    baseScale = 1.045 + activeEnergy * 0.016;
    targetTilt = 0.9 * Math.sin(timeSec * 2.1);
    targetY = breathY + (isSpeaking ? 2.6 * Math.sin(timeSec * 4.3) : 0);
    targetX = idleSwayX + 1.8 * Math.sin(timeSec * 1.4);
  } else if (emotion === 'thinking') {
    baseScale = 1.035;
    targetTilt = 1.2 + 0.5 * Math.sin(timeSec * 0.9);
    targetY = breathY * 0.8;
  } else if (emotion === 'welcoming') {
    baseScale = 1.04 + activeEnergy * 0.012;
    targetTilt = 1.0 * Math.sin(timeSec * 1.5);
    targetY = breathY + 1.8 * Math.sin(timeSec * 3.1);
  } else if (emotion === 'encouraging') {
    baseScale = 1.05;
    targetTilt = 0.8 * Math.sin(timeSec * 2.4);
    targetY = breathY + 2.4 * Math.sin(timeSec * 4.2);
  }

  return {
    translateX: Number(targetX.toFixed(2)),
    translateY: Number(targetY.toFixed(2)),
    rotateDeg: Number(targetTilt.toFixed(2)),
    scale: Number(baseScale.toFixed(4)),
    speakingPulse: Number(activeEnergy.toFixed(3)),
  };
}
