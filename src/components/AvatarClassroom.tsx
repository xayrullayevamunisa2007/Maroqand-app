import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Hand,
  Pause,
  Play,
  RotateCcw,
  Send,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { AvatarLesson, AvatarTwin, HandRaiseLog, LessonStep } from '../types/ustoz';
import {
  calculateLessonMastery,
  splitSpeechIntoCaptions,
  validateHandRaiseInput,
} from '../utils/lessonEngine';
import {
  inferTeacherEmotion,
  type TeacherEmotion,
} from '../utils/teacherAnimation';
import { AnimatedTeacherStage } from './AnimatedTeacherStage';

interface AvatarClassroomProps {
  lessons: AvatarLesson[];
  avatars: AvatarTwin[];
  activeLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  onLessonUpdated: (lesson: AvatarLesson) => void;
}

const SAMPLE_QUESTIONS = [
  'Nega aynan bu bosqich muhim? Sodda hayotiy misol bering.',
  'Bu qoidada eng ko‘p uchraydigan xato qaysi?',
];

export function AvatarClassroom({
  lessons,
  avatars,
  activeLessonId,
  onSelectLesson,
  onLessonUpdated,
}: AvatarClassroomProps) {
  const activeLesson = useMemo(
    () => lessons.find((l) => l.id === activeLessonId) ?? lessons[0] ?? null,
    [lessons, activeLessonId]
  );

  const activeAvatar = useMemo(() => {
    if (!activeLesson) return avatars[0] ?? null;
    return avatars.find((a) => a.id === activeLesson.avatarId) ?? avatars[0] ?? null;
  }, [activeLesson, avatars]);

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [captionIndex, setCaptionIndex] = useState(0);
  const [answeredQuizzes, setAnsweredQuizzes] = useState<Record<string, number>>({});
  const [manualEmotion, setManualEmotion] = useState<'auto' | TeacherEmotion>('auto');
  const [justAnsweredCorrectly, setJustAnsweredCorrectly] = useState(false);
  const [justAskedQuestion, setJustAskedQuestion] = useState(false);

  // Voice synthesis state (TTS WAV playback + Web Audio lip-sync energy)
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [audioSpeaking, setAudioSpeaking] = useState(false);
  const [audioEnergy, setAudioEnergy] = useState(0);
  const [voiceBars, setVoiceBars] = useState<number[]>([22, 34, 28, 42, 30, 24, 36]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRafRef = useRef<number>(0);

  // Live Hand-Raise ("Qo‘l ko‘tarib so‘rash") state
  const [handRaisedOpen, setHandRaisedOpen] = useState(false);
  const [studentName, setStudentName] = useState('Azizbek');
  const [questionText, setQuestionText] = useState('');
  const [handErrors, setHandErrors] = useState<Record<string, string>>({});
  const [askingLoading, setAskingLoading] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [pinnedSnippet, setPinnedSnippet] = useState<string | null>(null);

  // 1-Click Zero-Reshoot Patcher state
  const [editingStep, setEditingStep] = useState(false);
  const [draftScript, setDraftScript] = useState('');
  const [draftWhiteboardText, setDraftWhiteboardText] = useState('');
  const [patchLoading, setPatchLoading] = useState(false);
  const [patchMessage, setPatchMessage] = useState<string | null>(null);

  const currentStep: LessonStep | null = activeLesson
    ? activeLesson.steps[Math.min(stepIndex, Math.max(0, activeLesson.steps.length - 1))] ?? null
    : null;

  const captions = useMemo(
    () => (currentStep ? splitSpeechIntoCaptions(currentStep.spokenScript) : []),
    [currentStep]
  );

  // Reset step/playback cleanly when changing lessons
  useEffect(() => {
    setStepIndex(0);
    setCaptionIndex(0);
    setIsPlaying(false);
    setPinnedSnippet(null);
    setEditingStep(false);
    setPatchMessage(null);
    setTtsError(null);
    setAskError(null);
    setJustAnsweredCorrectly(false);
    setJustAskedQuestion(false);
    if (analyserRafRef.current) {
      window.cancelAnimationFrame(analyserRafRef.current);
      analyserRafRef.current = 0;
    }
    setAudioEnergy(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setAudioSpeaking(false);
    }
  }, [activeLessonId]);

  useEffect(() => {
    setCaptionIndex(0);
    setEditingStep(false);
    setPatchMessage(null);
  }, [stepIndex]);

  // Synchronized simulated cadence & caption progression while playing
  useEffect(() => {
    if (!isPlaying && !audioSpeaking) {
      setVoiceBars([18, 22, 16, 20, 18, 22, 16]);
      return;
    }

    const waveTimer = window.setInterval(() => {
      setVoiceBars([
        28 + Math.round(Math.random() * 58),
        36 + Math.round(Math.random() * 58),
        44 + Math.round(Math.random() * 50),
        32 + Math.round(Math.random() * 64),
        40 + Math.round(Math.random() * 54),
        30 + Math.round(Math.random() * 52),
        24 + Math.round(Math.random() * 48),
      ]);
    }, 170);

    return () => window.clearInterval(waveTimer);
  }, [isPlaying, audioSpeaking]);

  useEffect(() => {
    if (!isPlaying || captions.length === 0) return;

    const timer = window.setInterval(() => {
      setCaptionIndex((prev) => {
        if (prev + 1 < captions.length) {
          return prev + 1;
        }
        // Automatically advance to next step if available, otherwise pause
        if (activeLesson && stepIndex + 1 < activeLesson.steps.length) {
          setStepIndex((s) => s + 1);
          return 0;
        }
        setIsPlaying(false);
        return prev;
      });
    }, 3600);

    return () => window.clearInterval(timer);
  }, [isPlaying, captions.length, activeLesson, stepIndex]);

  if (!activeLesson || !currentStep || !activeAvatar) {
    return null;
  }

  const mastery = calculateLessonMastery(activeLesson.steps, answeredQuizzes);
  const teacherDisplayName = activeLesson.customAvatarName || activeAvatar.name;
  const currentCaption = captions[captionIndex] ?? currentStep.spokenScript;

  const currentEmotion = inferTeacherEmotion({
    caption: currentCaption,
    isPlaying,
    audioSpeaking,
    isThinkingAnswer: askingLoading,
    justAnsweredQuizCorrectly: justAnsweredCorrectly,
    justAskedQuestion,
    manualOverride: manualEmotion,
  });

  const handleTogglePlay = () => {
    if (audioSpeaking && audioRef.current) {
      audioRef.current.pause();
      setAudioSpeaking(false);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleSpeakWithGemini = async () => {
    setTtsError(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setAudioSpeaking(false);
    }

    setTtsLoading(true);
    setIsPlaying(false);
    try {
      const res = await fetch('/api/avatar/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: currentStep.spokenScript,
          voiceName: activeAvatar.voiceName,
          style: `${activeLesson.teachingTone}, clear Uzbek academic presenter`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTtsError(data.error || 'Ovoz sintezida xatolik yuz berdi.');
        return;
      }

      const audio = new Audio(`data:${data.mimeType};base64,${data.audioBase64}`);
      audioRef.current = audio;

      // Connect Web Audio Analyser for real-time lip-sync energy when supported
      try {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (Ctx) {
          const ctx = audioCtxRef.current ?? new Ctx();
          audioCtxRef.current = ctx;
          if (ctx.state === 'suspended') {
            await ctx.resume();
          }
          const src = ctx.createMediaElementSource(audio);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          src.connect(analyser);
          analyser.connect(ctx.destination);
          const bins = new Uint8Array(analyser.frequencyBinCount);
          const sample = () => {
            if (!audioRef.current || audioRef.current.paused || audioRef.current.ended) {
              setAudioEnergy(0);
              return;
            }
            analyser.getByteFrequencyData(bins);
            let sum = 0;
            for (let i = 0; i < bins.length; i += 1) sum += bins[i];
            const normalized = Math.min(1, sum / (bins.length * 140));
            setAudioEnergy(normalized);
            analyserRafRef.current = window.requestAnimationFrame(sample);
          };
          analyserRafRef.current = window.requestAnimationFrame(sample);
        }
      } catch {
        // Fallback to harmonic cadence if Web Audio graph is restricted
      }

      audio.onended = () => {
        setAudioSpeaking(false);
        setAudioEnergy(0);
      };
      audio.onerror = () => {
        setAudioSpeaking(false);
        setAudioEnergy(0);
        setTtsError('Audio faylni ijro etib bo‘lmadi.');
      };
      setAudioSpeaking(true);
      await audio.play();
    } catch {
      setTtsError('Server bilan bog‘lanishda xatolik yuz berdi.');
    } finally {
      setTtsLoading(false);
    }
  };

  const handleOpenHandRaise = () => {
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      setAudioSpeaking(false);
    }
    setHandRaisedOpen(true);
    setAskError(null);
  };

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAskError(null);

    const validation = validateHandRaiseInput({
      studentName,
      question: questionText,
    });
    if (!validation.valid) {
      setHandErrors(validation.errors);
      return;
    }

    setHandErrors({});
    setAskingLoading(true);
    setIsPlaying(false);

    try {
      const res = await fetch('/api/classroom/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId: activeLesson.id,
          stepId: currentStep.id,
          studentName: studentName.trim(),
          question: questionText.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.errors) setHandErrors(data.errors);
        setAskError(data.error || 'Savolga javob olishda xatolik yuz berdi.');
        return;
      }

      const updatedLesson = data.lesson as AvatarLesson;
      const newLog = data.handRaise as HandRaiseLog;
      onLessonUpdated(updatedLesson);
      setPinnedSnippet(newLog.whiteboardSnippet);
      setQuestionText('');
      setJustAskedQuestion(true);
      window.setTimeout(() => setJustAskedQuestion(false), 4500);
    } catch {
      setAskError('Server bilan bog‘lanishda xatolik yuz berdi.');
    } finally {
      setAskingLoading(false);
    }
  };

  const handleOpenPatcher = () => {
    setDraftScript(currentStep.spokenScript);
    setDraftWhiteboardText(currentStep.whiteboardLines.join('\n'));
    setPatchMessage(null);
    setEditingStep((prev) => !prev);
  };

  const handleSavePatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setPatchMessage(null);
    if (draftScript.trim().length < 10) {
      setPatchMessage('Nutq matni kamida 10 ta belgidan iborat bo‘lishi kerak.');
      return;
    }

    setPatchLoading(true);
    try {
      const lines = draftWhiteboardText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const res = await fetch(
        `/api/lessons/${encodeURIComponent(activeLesson.id)}/steps/${encodeURIComponent(currentStep.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            spokenScript: draftScript.trim(),
            whiteboardLines: lines,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setPatchMessage(data.error || 'Yangilashda xatolik yuz berdi.');
        return;
      }
      onLessonUpdated(data.lesson as AvatarLesson);
      setEditingStep(false);
      setPatchMessage(
        `Bosqich darhol yangilandi · Versiya v${(data.lesson as AvatarLesson).version}`
      );
    } catch {
      setPatchMessage('Server bilan bog‘lanib bo‘lmadi.');
    } finally {
      setPatchLoading(false);
    }
  };

  const stepHandRaises = activeLesson.handRaises.filter((hr) => hr.stepId === currentStep.id);
  const selectedQuizAnswer = answeredQuizzes[currentStep.id];

  return (
    <section
      id="classroom-section"
      className="py-12 sm:py-14 bg-[#F8FAFC] border-b border-slate-200"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Section Header + Full-width Lesson Switcher */}
        <div className="space-y-4 mb-6">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
              Jonli Darsxona
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-[66ch]">
              Ma’ruzachi matnni jonli o‘qib, kod va formulalar doskasini sinxron boshqaradi.
              Istalgan soniyada to‘xtatib savol bering yoki bosqichni bir zumda tahrirlang.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Mavjud darslar"
            className="flex max-w-full overflow-x-auto sm:flex-wrap items-center gap-1.5 p-1.5 bg-slate-200/70 rounded-lg w-fit"
          >
            {lessons.map((lesson) => {
              const selected = lesson.id === activeLesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectLesson(lesson.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {lesson.subject} · {lesson.title.split(':')[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Lesson Metadata Strip (Zero-Pill unboxed text) */}
        <div className="mb-6 pb-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 tabular-nums">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#0F172A]">{activeLesson.title}</span>
            <span aria-hidden="true">·</span>
            <span>{teacherDisplayName}</span>
            <span aria-hidden="true">·</span>
            <span>Daraja: {activeLesson.level}</span>
            <span aria-hidden="true">·</span>
            <span>Versiya v{activeLesson.version}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#059669] font-medium">
              {activeLesson.traditionalFilmingMinutes} daq video yozuv o‘rniga{' '}
              {activeLesson.aiGenerationSeconds} soniyada tuzilgan
            </span>
          </div>

          <div>
            O‘zlashtirish:{' '}
            <strong className="text-[#0F172A]">
              {mastery.correctCount}/{mastery.totalQuizzes} ({mastery.masteryPercent}%)
            </strong>
          </div>
        </div>

        {/* Two-Zone Sandbox Layout per 6_education_simulations.md */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT ZONE (7 cols / ~60%): Avatar Presenter + Interactive Whiteboard Stage */}
          <div className="lg:col-span-7 space-y-5">
            {/* Step Progress Tabs */}
            <div
              role="tablist"
              aria-label="Dars bosqichlari"
              className="flex max-w-full overflow-x-auto items-center gap-2 pb-1"
            >
              {activeLesson.steps.map((st, idx) => {
                const isActive = idx === stepIndex;
                return (
                  <button
                    key={st.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setStepIndex(idx)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      isActive
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
                    }`}
                  >
                    {idx + 1}-qism · {st.durationSeconds}s
                  </button>
                );
              })}
            </div>

            {/* Unified Stage: Avatar Video-Call Frame + Synchronized Whiteboard */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              {/* Top Stage Bar: Animated Teacher Performer + Live Speech & Emotion Controls */}
              <div className="p-5 bg-[#0F172A] text-white grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-5">
                  <AnimatedTeacherStage
                    avatarId={activeAvatar.id}
                    teacherName={teacherDisplayName}
                    teacherPhotoUrl={activeAvatar.avatarImageUrl}
                    customAvatarUrl={activeLesson.customAvatarUrl}
                    emotion={currentEmotion}
                    isSpeaking={isPlaying || audioSpeaking}
                    audioEnergy={audioEnergy}
                  />
                </div>

                <div className="sm:col-span-7 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                      <div className="flex items-center gap-2">
                        <span className="font-medium tracking-wide">
                          {audioSpeaking
                            ? 'JONLI OVOZLI IJRO'
                            : isPlaying
                              ? 'MA’RUZA IJRO ETILMOQDA'
                              : 'PAUZADA · SAVOLGA TAYYOR'}
                        </span>
                        {/* Live speaking equalizer bars */}
                        <div
                          aria-hidden="true"
                          className="flex items-end gap-0.5 h-3.5 shrink-0"
                        >
                          {voiceBars.map((heightPct, i) => (
                            <span
                              key={i}
                              className={`w-0.5 rounded-xs transition-all duration-150 ${
                                isPlaying || audioSpeaking ? 'bg-[#38BDF8]' : 'bg-slate-600'
                              }`}
                              style={{ height: `${heightPct}%` }}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="font-mono-tabular text-slate-400">
                        {captionIndex + 1}/{Math.max(1, captions.length)}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-white mt-1.5">
                      {currentStep.title}
                    </h3>
                    <p
                      aria-live="polite"
                      className="mt-2.5 text-sm text-slate-200 leading-relaxed min-h-[60px]"
                    >
                      “{currentCaption}”
                    </p>
                  </div>

                  {/* Playback & Voice Controls */}
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F172A] bg-white hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {isPlaying ? 'Pauza' : 'Darsni boshlash'}
                    </button>

                    <button
                      type="button"
                      disabled={ttsLoading}
                      onClick={handleSpeakWithGemini}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      {ttsLoading ? 'Ovoz...' : 'Ovozda eshitish'}
                    </button>

                    <div className="inline-flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={stepIndex === 0}
                        onClick={() => setStepIndex((s) => Math.max(0, s - 1))}
                        aria-label="Oldingi bosqich"
                        className="p-2 text-slate-200 hover:text-white disabled:opacity-40 border border-slate-700 rounded-md cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={stepIndex + 1 >= activeLesson.steps.length}
                        onClick={() =>
                          setStepIndex((s) => Math.min(activeLesson.steps.length - 1, s + 1))
                        }
                        aria-label="Keyingi bosqich"
                        className="p-2 text-slate-200 hover:text-white disabled:opacity-40 border border-slate-700 rounded-md cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleOpenHandRaise}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Hand className="w-3.5 h-3.5" />
                      Qo‘l ko‘tarib so‘rash
                    </button>
                  </div>

                  {ttsError && (
                    <p className="text-xs text-amber-300 bg-amber-950/50 border border-amber-800 rounded-md px-3 py-2">
                      {ttsError}
                    </p>
                  )}
                </div>

                {/* Full-width Single-Row Interactive Teacher Expression & Gesture Selector */}
                <div
                  role="group"
                  aria-label="Ma’ruzachi harakati va emotsiyasi"
                  className="sm:col-span-12 flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-800/80"
                >
                  <span className="text-[11px] text-slate-400 mr-1 whitespace-nowrap">
                    Harakat:
                  </span>
                  {(
                    [
                      { id: 'auto', label: 'Avto' },
                      { id: 'welcoming', label: 'Salomlashish' },
                      { id: 'explaining', label: 'Tushuntirish' },
                      { id: 'emphasizing', label: 'Urg‘u' },
                      { id: 'thinking', label: 'O‘ylash' },
                      { id: 'encouraging', label: 'Tabassum' },
                    ] as Array<{ id: 'auto' | TeacherEmotion; label: string }>
                  ).map((item) => {
                    const active = manualEmotion === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setManualEmotion(item.id)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#38BDF8] text-[#0F172A]'
                            : 'bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Synchronized Smart Whiteboard Canvas */}
              <div className="p-5 sm:p-6 bg-white space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0284C7]">
                      Sinxron Interaktiv Doska ·{' '}
                      {currentStep.whiteboardType === 'code'
                        ? 'Jonli Kod'
                        : currentStep.whiteboardType === 'formula'
                          ? 'Matematik Formula'
                          : currentStep.whiteboardType === 'comparison'
                            ? 'Qiyosiy Tahlil'
                            : 'Tizim Sxemasi'}
                    </p>
                    <h4 className="text-base font-semibold text-[#0F172A] mt-0.5">
                      {currentStep.whiteboardTitle}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenPatcher}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#0284C7]" />
                    {editingStep ? 'Tahrirni yopish' : 'Matnni tezkor yangilash'}
                  </button>
                </div>

                {currentStep.formulaExpression && (
                  <div className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200 font-mono-tabular text-sm sm:text-base font-medium text-[#0F172A] overflow-x-auto">
                    {currentStep.formulaExpression}
                  </div>
                )}

                {currentStep.whiteboardType === 'diagram' && (
                  <div className="p-4 rounded-lg border border-slate-200 bg-[#F8FAFC] overflow-x-auto">
                    <svg
                      viewBox="0 0 680 110"
                      className="w-full min-w-[460px] h-24"
                      role="img"
                      aria-label={currentStep.whiteboardTitle}
                    >
                      {currentStep.whiteboardLines.slice(0, 3).map((line, i) => {
                        const x = 14 + i * 224;
                        const label = line.length > 28 ? `${line.slice(0, 26)}…` : line;
                        return (
                          <g key={i}>
                            <rect
                              x={x}
                              y={18}
                              width={196}
                              height={72}
                              rx={8}
                              fill="#FFFFFF"
                              stroke="#CBD5E1"
                              strokeWidth={1.5}
                            />
                            <text
                              x={x + 12}
                              y={40}
                              fontSize="11"
                              fontWeight="600"
                              fill="#0284C7"
                            >
                              {`${i + 1}-bosqich`}
                            </text>
                            <text
                              x={x + 12}
                              y={62}
                              fontSize="11"
                              fill="#0F172A"
                            >
                              {label}
                            </text>
                            {i < Math.min(2, currentStep.whiteboardLines.length - 1) && (
                              <path
                                d={`M ${x + 200} 54 L ${x + 218} 54`}
                                stroke="#0284C7"
                                strokeWidth="2"
                                markerEnd="url(#arrow)"
                              />
                            )}
                          </g>
                        );
                      })}
                      <defs>
                        <marker
                          id="arrow"
                          markerWidth="8"
                          markerHeight="8"
                          refX="6"
                          refY="4"
                          orient="auto"
                        >
                          <path d="M0,0 L8,4 L0,8 Z" fill="#0284C7" />
                        </marker>
                      </defs>
                    </svg>
                  </div>
                )}

                {currentStep.whiteboardType === 'code' ? (
                  <pre className="p-4 rounded-lg bg-[#0F172A] text-slate-100 font-mono-tabular text-xs sm:text-sm leading-relaxed overflow-x-auto">
                    {currentStep.whiteboardLines.map((line, idx) => (
                      <div key={idx} className="flex gap-4">
                        <span className="text-slate-500 select-none w-5 text-right tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{line}</span>
                      </div>
                    ))}
                  </pre>
                ) : (
                  <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
                    {currentStep.whiteboardLines.map((line, idx) => (
                      <li
                        key={idx}
                        className="px-4 py-3 text-sm text-[#0F172A] flex items-start gap-3"
                      >
                        <span className="font-mono-tabular text-xs font-semibold text-[#0284C7] mt-0.5 tabular-nums">
                          0{idx + 1}
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {pinnedSnippet && (
                  <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                    <span className="font-semibold">Ustoz doskaga qo‘shgan eslatma: </span>
                    <span className="font-mono-tabular">{pinnedSnippet}</span>
                  </div>
                )}

                {patchMessage && (
                  <p className="text-xs font-medium text-[#0284C7] bg-sky-50 border border-sky-200 rounded-lg px-3.5 py-2.5">
                    {patchMessage}
                  </p>
                )}

                {/* 1-Click Zero-Reshoot Inline Script Patcher */}
                {editingStep && (
                  <form
                    onSubmit={handleSavePatch}
                    className="p-4 rounded-lg border border-slate-300 bg-[#F8FAFC] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h5 className="text-xs font-semibold text-[#0F172A]">
                        Bosqichni matn orqali darhol yangilash (v{activeLesson.version} → v
                        {activeLesson.version + 1})
                      </h5>
                    </div>
                    <div>
                      <label
                        htmlFor="patch-script"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Ma’ruzachi nutqi matni
                      </label>
                      <textarea
                        id="patch-script"
                        rows={3}
                        value={draftScript}
                        onChange={(e) => setDraftScript(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-md text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="patch-whiteboard"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Doska satrlari (har bir qator alohida)
                      </label>
                      <textarea
                        id="patch-whiteboard"
                        rows={3}
                        value={draftWhiteboardText}
                        onChange={(e) => setDraftWhiteboardText(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-300 rounded-md text-xs font-mono-tabular"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={patchLoading}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 rounded-md cursor-pointer"
                      >
                        {patchLoading ? 'Saqlanmoqda...' : 'O‘zgarishlarni saqlash'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingStep(false)}
                        className="px-3 py-2 text-xs font-medium text-slate-700 hover:text-[#0F172A] cursor-pointer"
                      >
                        Bekor qilish
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT ZONE (5 cols / ~40%): Checkpoint Micro-Quiz + Live Hand-Raise Q&A */}
          <div className="lg:col-span-5 space-y-5">
            {/* Checkpoint Micro-Quiz Card */}
            <div className="p-5 rounded-xl border border-slate-200 bg-white space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  Tushunishni tekshirish (Mini-nazorat)
                </h3>
                <span className="text-xs text-slate-500 tabular-nums">
                  {stepIndex + 1}/{activeLesson.steps.length}-bosqich
                </span>
              </div>

              {currentStep.checkpointQuestion ? (
                <div className="space-y-3">
                  <p className="text-sm font-medium text-[#0F172A]">
                    {currentStep.checkpointQuestion.question}
                  </p>
                  <div className="space-y-2">
                    {currentStep.checkpointQuestion.options.map((option, idx) => {
                      const chosen = selectedQuizAnswer === idx;
                      const isCorrect =
                        currentStep.checkpointQuestion &&
                        idx === currentStep.checkpointQuestion.correctIndex;
                      const showResult = typeof selectedQuizAnswer === 'number';

                      let btnStyle =
                        'bg-[#F8FAFC] border-slate-200 text-[#0F172A] hover:border-[#0284C7]';
                      if (showResult && isCorrect) {
                        btnStyle = 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium';
                      } else if (showResult && chosen && !isCorrect) {
                        btnStyle = 'bg-red-50 border-red-300 text-red-950';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setAnsweredQuizzes((prev) => ({
                              ...prev,
                              [currentStep.id]: idx,
                            }));
                            if (
                              currentStep.checkpointQuestion &&
                              idx === currentStep.checkpointQuestion.correctIndex
                            ) {
                              setJustAnsweredCorrectly(true);
                              window.setTimeout(() => setJustAnsweredCorrectly(false), 3800);
                            }
                          }}
                          className={`w-full text-left px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                        >
                          <span>{option}</span>
                          {showResult && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                          )}
                          {showResult && chosen && !isCorrect && (
                            <XCircle className="w-4 h-4 text-red-700 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {typeof selectedQuizAnswer === 'number' && (
                    <div className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs text-slate-700 flex items-start justify-between gap-2">
                      <span>{currentStep.checkpointQuestion.explanation}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setAnsweredQuizzes((prev) => {
                            const next = { ...prev };
                            delete next[currentStep.id];
                            return next;
                          })
                        }
                        aria-label="Testni qayta yechish"
                        className="text-[#0284C7] hover:underline shrink-0 cursor-pointer inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Qayta
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-600">
                  Bu bosqichda nazariy isbot berilgan. Keyingi qismga o‘tishingiz yoki pastdan
                  ustozga savol berishingiz mumkin.
                </p>
              )}
            </div>

            {/* Live "Qo‘l ko‘tarib so‘rash" Interactive Q&A Panel */}
            <div className="p-5 rounded-xl border border-slate-200 bg-white space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    Qo‘l ko‘tarib savol berish (Jonli Ustoz)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Video darslardan farqli — istalgan joyida to‘xtatib so‘rang
                  </p>
                </div>
                <span className="text-xs font-mono-tabular text-[#0284C7] font-semibold">
                  {currentStep.hotspotQuestionCount} savol
                </span>
              </div>

              <form onSubmit={handleAskSubmit} noValidate className="space-y-3">
                <div>
                  <label htmlFor="student-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Talaba ismi
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    value={studentName}
                    onChange={(e) => {
                      setStudentName(e.target.value);
                      setHandErrors((prev) => ({ ...prev, studentName: '' }));
                    }}
                    placeholder="Ismingiz"
                    className="w-full h-9 px-3 border border-slate-300 rounded-md text-xs sm:text-sm"
                  />
                  {handErrors.studentName && (
                    <p className="text-xs text-red-700 mt-1">{handErrors.studentName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="student-question" className="block text-xs font-medium text-slate-700 mb-1">
                    Savolingiz (joriy bosqich bo‘yicha)
                  </label>
                  <textarea
                    id="student-question"
                    rows={2}
                    value={questionText}
                    onFocus={() => setHandRaisedOpen(true)}
                    onChange={(e) => {
                      setQuestionText(e.target.value);
                      setHandErrors((prev) => ({ ...prev, question: '' }));
                    }}
                    placeholder="Masalan: Shu formuladagi qiymat 0 bo‘lsa nima bo‘ladi?"
                    className="w-full p-2.5 border border-slate-300 rounded-md text-xs sm:text-sm"
                  />
                  {handErrors.question && (
                    <p className="text-xs text-red-700 mt-1">{handErrors.question}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_QUESTIONS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setQuestionText(sample)}
                      className="text-left text-[11px] text-[#0284C7] hover:underline cursor-pointer"
                    >
                      “{sample}”
                    </button>
                  ))}
                </div>

                {askError && (
                  <p className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                    {askError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={askingLoading}
                  className="w-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-[#0F172A] hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {askingLoading
                    ? `${teacherDisplayName} o‘ylamoqda...`
                    : handRaisedOpen
                      ? 'Ustozga savolni yuborish'
                      : 'Qo‘l ko‘tarib savol berish'}
                </button>
              </form>

              {/* Recent Step Q&A Thread */}
              {stepHandRaises.length > 0 && (
                <div className="pt-3 border-t border-slate-200 space-y-3 max-h-[260px] overflow-y-auto">
                  <p className="text-xs font-semibold text-slate-500">
                    Ushbu bosqichdagi savol-javoblar ({stepHandRaises.length})
                  </p>
                  <div className="divide-y divide-slate-200">
                    {stepHandRaises.map((hr) => (
                      <div key={hr.id} className="py-2.5 text-xs space-y-1">
                        <p className="font-semibold text-[#0F172A]">
                          {hr.studentName}: “{hr.question}”
                        </p>
                        <p className="text-slate-700 leading-relaxed">{hr.avatarAnswer}</p>
                        <p className="font-mono-tabular text-[11px] text-[#0284C7]">
                          Doska eslatmasi: {hr.whiteboardSnippet}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
