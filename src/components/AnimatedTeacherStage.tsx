import { useEffect, useMemo, useRef, useState } from 'react';
import {
  computeRealHumanMotion,
  EMOTION_LABELS_UZ,
  getTeacherPosePhotos,
  type TeacherEmotion,
} from '../utils/teacherAnimation';

interface AnimatedTeacherStageProps {
  avatarId: string;
  teacherName: string;
  teacherPhotoUrl?: string;
  customAvatarUrl?: string;
  emotion: TeacherEmotion;
  isSpeaking: boolean;
  audioEnergy?: number;
}

export function AnimatedTeacherStage({
  avatarId,
  teacherName,
  teacherPhotoUrl,
  customAvatarUrl,
  emotion,
  isSpeaking,
  audioEnergy = 0,
}: AnimatedTeacherStageProps) {
  const posePhotos = useMemo(
    () => getTeacherPosePhotos(avatarId, teacherPhotoUrl, customAvatarUrl),
    [avatarId, teacherPhotoUrl, customAvatarUrl]
  );

  const targetPhotoUrl = posePhotos[emotion] || posePhotos.neutral;

  const [primaryUrl, setPrimaryUrl] = useState(targetPhotoUrl);
  const [secondaryUrl, setSecondaryUrl] = useState<string | null>(null);
  const [crossfadeVisible, setCrossfadeVisible] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const primaryImgRef = useRef<HTMLImageElement | null>(null);
  const secondaryImgRef = useRef<HTMLImageElement | null>(null);

  const emotionRef = useRef(emotion);
  const speakingRef = useRef(isSpeaking);
  const audioEnergyRef = useRef(audioEnergy);

  useEffect(() => {
    emotionRef.current = emotion;
  }, [emotion]);

  useEffect(() => {
    speakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    audioEnergyRef.current = audioEnergy;
  }, [audioEnergy]);

  // Preload all expression photos for the active teacher so emotion switches are instant
  useEffect(() => {
    const urls = Array.from(new Set(Object.values(posePhotos)));
    for (const url of urls) {
      const preload = new Image();
      preload.src = url;
    }
    setImgFailed(false);
    setPrimaryUrl(posePhotos[emotionRef.current] || posePhotos.neutral);
    setSecondaryUrl(null);
    setCrossfadeVisible(false);
  }, [posePhotos]);

  // Smooth photographic crossfade whenever target expression pose changes
  useEffect(() => {
    if (targetPhotoUrl === primaryUrl) return;
    setSecondaryUrl(targetPhotoUrl);
    setCrossfadeVisible(false);
    const frame = window.requestAnimationFrame(() => {
      setCrossfadeVisible(true);
    });
    const commitTimer = window.setTimeout(() => {
      setPrimaryUrl(targetPhotoUrl);
      setSecondaryUrl(null);
      setCrossfadeVisible(false);
    }, 340);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(commitTimer);
    };
  }, [targetPhotoUrl, primaryUrl]);

  // 60fps direct-DOM compositor motion (zero React re-renders per frame)
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const applyTransform = (x: number, y: number, deg: number, scale: number, pulse: number) => {
      const transformValue = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${deg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      if (primaryImgRef.current) {
        primaryImgRef.current.style.transform = transformValue;
      }
      if (secondaryImgRef.current) {
        secondaryImgRef.current.style.transform = transformValue;
      }
      if (stageRef.current) {
        stageRef.current.style.borderColor = speakingRef.current
          ? `rgba(56, 189, 248, ${(0.45 + pulse * 0.45).toFixed(2)})`
          : 'rgb(51 65 85)';
      }
    };

    if (reducedMotion) {
      const staticPose = computeRealHumanMotion({
        timeSec: 0,
        emotion,
        isSpeaking,
        audioEnergy,
        reducedMotion: true,
      });
      applyTransform(
        staticPose.translateX,
        staticPose.translateY,
        staticPose.rotateDeg,
        staticPose.scale,
        staticPose.speakingPulse
      );
      return;
    }

    let rafId = 0;
    const startMs = performance.now();

    let smoothX = 0;
    let smoothY = 0;
    let smoothDeg = 0;
    let smoothScale = 1.03;
    let smoothPulse = 0;

    const tick = (nowMs: number) => {
      const t = (nowMs - startMs) / 1000;
      const target = computeRealHumanMotion({
        timeSec: t,
        emotion: emotionRef.current,
        isSpeaking: speakingRef.current,
        audioEnergy: audioEnergyRef.current,
        reducedMotion: false,
      });

      const alpha = 0.14;
      smoothX += (target.translateX - smoothX) * alpha;
      smoothY += (target.translateY - smoothY) * alpha;
      smoothDeg += (target.rotateDeg - smoothDeg) * alpha;
      smoothScale += (target.scale - smoothScale) * alpha;
      smoothPulse += (target.speakingPulse - smoothPulse) * 0.22;

      applyTransform(smoothX, smoothY, smoothDeg, smoothScale, smoothPulse);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [emotion, isSpeaking]);

  return (
    <div
      ref={stageRef}
      data-testid="animated-teacher-stage"
      data-emotion={emotion}
      data-speaking={String(isSpeaking)}
      className="relative aspect-square max-w-[236px] w-full mx-auto rounded-xl overflow-hidden border border-slate-700 bg-slate-900 transition-colors duration-200"
    >
      {!imgFailed ? (
        <div className="relative w-full h-full overflow-hidden">
          <img
            ref={primaryImgRef}
            src={primaryUrl}
            alt={`${teacherName} — ${EMOTION_LABELS_UZ[emotion].toLowerCase()}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-top origin-[50%_38%] will-change-transform"
          />
          {secondaryUrl && (
            <img
              ref={secondaryImgRef}
              src={secondaryUrl}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`absolute inset-0 w-full h-full object-cover object-top origin-[50%_38%] will-change-transform transition-opacity duration-300 ${
                crossfadeVisible ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center bg-gradient-to-b from-slate-800 to-slate-900">
          <span className="text-sm font-semibold text-white">{teacherName}</span>
          <span className="text-xs text-slate-300 mt-1">{EMOTION_LABELS_UZ[emotion]}</span>
        </div>
      )}

      {/* Clean teacher name & live emotion scrim */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3 pt-6 pb-2.5 flex flex-col gap-0.5 pointer-events-none">
        <span className="text-[11px] font-semibold text-white truncate">{teacherName}</span>
        <span className="text-[10px] font-medium text-[#38BDF8] truncate">
          {EMOTION_LABELS_UZ[emotion]}
        </span>
      </div>
    </div>
  );
}
