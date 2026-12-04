import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRealHumanMotion,
  getTeacherPosePhotos,
  getTeacherRigAppearance,
  inferTeacherEmotion,
} from './teacherAnimation';

test('getTeacherRigAppearance and getTeacherPosePhotos map real photographic expressions per teacher', () => {
  const alisherRig = getTeacherRigAppearance('avatar-alisher');
  assert.equal(alisherRig.rigId, 'alisher');

  const alisherPhotos = getTeacherPosePhotos('avatar-alisher');
  assert.ok(alisherPhotos.explaining.includes('alisher_explaining_gesture'));
  assert.ok(alisherPhotos.thinking.includes('alisher_thinking_pose'));
  assert.ok(alisherPhotos.emphasizing.includes('alisher_emphasizing_point'));

  const malikaPhotos = getTeacherPosePhotos('avatar-malika');
  assert.ok(malikaPhotos.explaining.includes('malika_explaining_gesture'));
  assert.ok(malikaPhotos.thinking.includes('malika_thinking_pose'));

  const customPhotos = getTeacherPosePhotos('avatar-alisher', undefined, 'data:image/png;base64,ABC');
  assert.equal(customPhotos.explaining, 'data:image/png;base64,ABC');
  assert.equal(customPhotos.thinking, 'data:image/png;base64,ABC');
});

test('inferTeacherEmotion transitions cleanly across greetings, questions, emphasis, and praise', () => {
  assert.equal(
    inferTeacherEmotion({
      caption: 'Assalomu alaykum! Bugun rekursiyani ko‘ramiz.',
      isPlaying: false,
      audioSpeaking: false,
      isThinkingAnswer: false,
      justAnsweredQuizCorrectly: false,
      justAskedQuestion: false,
    }),
    'welcoming'
  );

  assert.equal(
    inferTeacherEmotion({
      caption: 'Assalomu alaykum! Bugun rekursiyani ko‘ramiz.',
      isPlaying: true,
      audioSpeaking: false,
      isThinkingAnswer: false,
      justAnsweredQuizCorrectly: false,
      justAskedQuestion: false,
    }),
    'explaining'
  );

  assert.equal(
    inferTeacherEmotion({
      caption: 'Agar Base Case bo‘lmasa nima sodir bo‘ladi?',
      isPlaying: true,
      audioSpeaking: false,
      isThinkingAnswer: false,
      justAnsweredQuizCorrectly: false,
      justAskedQuestion: false,
    }),
    'thinking'
  );

  assert.equal(
    inferTeacherEmotion({
      caption: 'Bu xavfsizlik qoidasi hech qachon buzilmasligi shart.',
      isPlaying: true,
      audioSpeaking: false,
      isThinkingAnswer: false,
      justAnsweredQuizCorrectly: false,
      justAskedQuestion: false,
    }),
    'emphasizing'
  );

  assert.equal(
    inferTeacherEmotion({
      caption: 'Keyingi qadamga o‘tamiz.',
      isPlaying: false,
      audioSpeaking: false,
      isThinkingAnswer: false,
      justAnsweredQuizCorrectly: true,
      justAskedQuestion: false,
    }),
    'encouraging'
  );
});

test('computeRealHumanMotion generates smooth bounded camera/head transforms and respects reduced motion', () => {
  const active = computeRealHumanMotion({
    timeSec: 1.8,
    emotion: 'emphasizing',
    isSpeaking: true,
    audioEnergy: 0.75,
  });
  assert.ok(active.scale > 1.05 && active.scale < 1.15);
  assert.ok(active.speakingPulse > 0.2);

  const reduced = computeRealHumanMotion({
    timeSec: 1.8,
    emotion: 'emphasizing',
    isSpeaking: false,
    audioEnergy: 0,
    reducedMotion: true,
  });
  assert.equal(reduced.translateX, 0);
  assert.equal(reduced.translateY, 0);
  assert.equal(reduced.rotateDeg, 0);
});
