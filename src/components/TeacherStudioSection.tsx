import { BarChart3, CheckCircle2, Clock, Presentation, Upload } from 'lucide-react';
import { useState } from 'react';
import type {
  AvatarLesson,
  AvatarTwin,
  LessonLevel,
  TeachingTone,
} from '../types/ustoz';
import { getStepHotspotRanking, validateTeacherStudioInput } from '../utils/lessonEngine';

interface TeacherStudioSectionProps {
  avatars: AvatarTwin[];
  lessons: AvatarLesson[];
  onLessonCreated: (lesson: AvatarLesson) => void;
  onSelectLessonForClassroom: (lessonId: string) => void;
}

const STUDIO_PRESETS = [
  {
    label: 'Python Dekoratorlari',
    title: 'Python Dekoratorlari va Funksiya O‘rash',
    subject: 'Dasturlash',
    level: 'O‘rta' as LessonLevel,
    sourceNotes:
      '1. Funksiya Python da birinchi darajali obyekt ekanligi (argument sifatida uzatish).\n2. @logger dekoratorini yozish va *args, **kwargs bilan ishlash.\n3. Real amaliy misol: API so‘rov vaqtini o‘lchovchi @measure_time dekoratori.',
  },
  {
    label: 'Kvadrat Tenglama',
    title: 'Kvadrat tenglama va Diskriminantning geometrik ma’nosi',
    subject: 'Matematika',
    level: 'Boshlang‘ich' as LessonLevel,
    sourceNotes:
      '1. ax² + bx + c = 0 tenglamaning parabola grafigi bilan bog‘liqligi.\n2. Diskriminant D = b² - 4ac uchta holati: D > 0 (2 ildiz), D = 0 (1 ildiz), D < 0 (haqiqiy ildiz yo‘q).\n3. Viet teoremasi orqali og‘zaki yechish siri.',
  },
];

export function TeacherStudioSection({
  avatars,
  lessons,
  onLessonCreated,
  onSelectLessonForClassroom,
}: TeacherStudioSectionProps) {
  const [selectedAvatarId, setSelectedAvatarId] = useState(avatars[0]?.id ?? 'avatar-alisher');
  const [customAvatarName, setCustomAvatarName] = useState('');
  const [customAvatarPreview, setCustomAvatarPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [level, setLevel] = useState<LessonLevel>('O‘rta');
  const [teachingTone, setTeachingTone] = useState<TeachingTone>('Sodda va misollar bilan');
  const [sourceNotes, setSourceNotes] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [createdBanner, setCreatedBanner] = useState<string | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
      setSubmitError('Iltimos, 2 MB gacha bo‘lgan rasm faylini tanlang.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomAvatarPreview(reader.result);
        setSubmitError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const applyPreset = (preset: (typeof STUDIO_PRESETS)[number]) => {
    setTitle(preset.title);
    setSubject(preset.subject);
    setLevel(preset.level);
    setSourceNotes(preset.sourceNotes);
    setFieldErrors({});
    setSubmitError(null);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setCreatedBanner(null);

    const validation = validateTeacherStudioInput({
      title,
      subject,
      sourceNotes,
      avatarId: selectedAvatarId,
      teachingTone,
    });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setGenerating(true);

    try {
      const res = await fetch('/api/lessons/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          subject: subject.trim(),
          level,
          avatarId: selectedAvatarId,
          customAvatarName: customAvatarName.trim() || undefined,
          teachingTone,
          sourceNotes: sourceNotes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.errors) setFieldErrors(data.errors);
        setSubmitError(data.error || 'Avatar darsini yaratishda xatolik yuz berdi.');
        return;
      }

      const generated = data.lesson as AvatarLesson;
      if (customAvatarPreview) {
        generated.customAvatarUrl = customAvatarPreview;
      }
      onLessonCreated(generated);
      setCreatedBanner(
        `“${generated.title}” atigi ${generated.aiGenerationSeconds} soniyada tuzildi (${generated.traditionalFilmingMinutes} daqiqa tayyorgarlik vaqti tejaldi).`
      );
      setTitle('');
      setSubject('');
      setSourceNotes('');
    } catch {
      setSubmitError('Server bilan bog‘lanishda xatolik yuz berdi.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <>
      {/* Teacher & Developer Lesson Studio */}
      <section id="studio-section" className="py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
                Dars Konstruktori: Konspektdan Tayyor Darsgacha
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-[68ch]">
                Ma’ruzachi profilini tanlang yoki shaxsiy suratingizni yuklang, texnik reja yoki
                kod konspektini joylang — tizim uni nutq ssenariysi, sinxron doska va nazorat
                testlariga aylantiradi.
              </p>
            </div>

            <div className="flex flex-wrap md:flex-nowrap items-center gap-2 shrink-0">
              <span className="text-xs text-slate-500 whitespace-nowrap">Tezkor namuna:</span>
              {STUDIO_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] border border-slate-300 hover:border-[#0284C7] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 5 cols: Avatar Twin Picker + Custom Photo */}
            <div className="lg:col-span-5 space-y-4">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                1. O‘qituvchi profilini tanlang
              </h3>

              <div className="space-y-3">
                {avatars.map((av) => {
                  const selected = av.id === selectedAvatarId;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setSelectedAvatarId(av.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-center gap-3.5 cursor-pointer ${
                        selected
                          ? 'bg-[#F8FAFC] border-[#0284C7]'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={av.avatarImageUrl}
                        alt={av.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-lg object-cover shrink-0 border border-slate-200"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A] truncate">{av.name}</p>
                        <p className="text-xs text-slate-600 truncate">{av.role}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                          Ovoz: {av.voiceName} · {av.languages.join(' / ')} ·{' '}
                          {av.filmingSpeedMultiplier}x tezlik
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-3">
                <p className="text-xs font-semibold text-[#0F172A]">
                  Yoki o‘z suratingiz bilan shaxsiy profil yarating (ixtiyoriy)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <input
                    type="text"
                    placeholder="Ismingiz (masalan: Azizbek U.)"
                    value={customAvatarName}
                    onChange={(e) => setCustomAvatarName(e.target.value)}
                    className="h-9 px-3 bg-white border border-slate-300 rounded-md text-xs"
                  />
                  <label className="h-9 px-3 bg-white border border-slate-300 hover:border-[#0284C7] rounded-md text-xs font-medium text-[#0F172A] flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#0284C7]" />
                    <span>Foto yuklash</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
                {customAvatarPreview && (
                  <div className="flex items-center gap-2.5 text-xs text-emerald-800">
                    <img
                      src={customAvatarPreview}
                      alt="Yuklangan o‘qituvchi surati"
                      className="w-9 h-9 rounded-md object-cover border border-emerald-300"
                    />
                    <span>Shaxsiy avatar surati tayyorlandi</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right 7 cols: Lecture Notes -> AI Avatar Lesson Form */}
            <form
              onSubmit={handleGenerate}
              noValidate
              className="lg:col-span-7 p-6 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-4"
            >
              <h3 className="text-sm font-semibold text-[#0F172A]">
                2. Dars rejasi yoki xom konspektni kiriting
              </h3>

              {createdBanner && (
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{createdBanner}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="studio-title" className="block text-xs font-medium text-slate-700 mb-1">
                    Dars mavzusi
                  </label>
                  <input
                    id="studio-title"
                    type="text"
                    placeholder="Masalan: Dinamik dasturlash asoslari"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      setFieldErrors((p) => ({ ...p, title: '' }));
                    }}
                    className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                  />
                  {fieldErrors.title && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.title}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="studio-subject" className="block text-xs font-medium text-slate-700 mb-1">
                    Fan yo‘nalishi
                  </label>
                  <input
                    id="studio-subject"
                    type="text"
                    placeholder="Masalan: Informatika, Fizika"
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      setFieldErrors((p) => ({ ...p, subject: '' }));
                    }}
                    className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                  />
                  {fieldErrors.subject && (
                    <p className="text-xs text-red-700 mt-1">{fieldErrors.subject}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="studio-level" className="block text-xs font-medium text-slate-700 mb-1">
                    Auditoriya darajasi
                  </label>
                  <select
                    id="studio-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as LessonLevel)}
                    className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                  >
                    <option value="Boshlang‘ich">Boshlang‘ich</option>
                    <option value="O‘rta">O‘rta</option>
                    <option value="Pro / Universitet">Pro / Universitet</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="studio-tone" className="block text-xs font-medium text-slate-700 mb-1">
                    Tushuntirish uslubi
                  </label>
                  <select
                    id="studio-tone"
                    value={teachingTone}
                    onChange={(e) => setTeachingTone(e.target.value as TeachingTone)}
                    className="w-full h-10 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                  >
                    <option value="Sodda va misollar bilan">Sodda va misollar bilan</option>
                    <option value="Mantiqiy va qat’iy">Mantiqiy va qat’iy</option>
                    <option value="Imtihon va amaliyotga yo‘naltirilgan">
                      Imtihon va amaliyotga yo‘naltirilgan
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="studio-notes" className="block text-xs font-medium text-slate-700 mb-1">
                  Dars konspekti, formulalar yoki kod rejasi
                </label>
                <textarea
                  id="studio-notes"
                  rows={5}
                  placeholder="Darsda tushuntirmoqchi bo‘lgan asosiy 3 ta fikr, formula yoki kod namunasini yozing..."
                  value={sourceNotes}
                  onChange={(e) => {
                    setSourceNotes(e.target.value);
                    setFieldErrors((p) => ({ ...p, sourceNotes: '' }));
                  }}
                  className="w-full p-3 bg-white border border-slate-300 rounded-lg text-sm"
                />
                {fieldErrors.sourceNotes && (
                  <p className="text-xs text-red-700 mt-1">{fieldErrors.sourceNotes}</p>
                )}
              </div>

              {submitError && (
                <p className="text-xs sm:text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={generating}
                className="w-full py-3.5 px-6 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Presentation className="w-4 h-4" />
                {generating
                  ? 'Dars bosqichlari tuzilmoqda...'
                  : '45 soniyada Interaktiv Dars yaratish'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Lesson Library & Student Question Hotspot Analytics */}
      <section id="library-section" className="py-12 sm:py-16 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div id="analytics-section">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
              Darslar kutubxonasi va Talaba savollari radari
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-[68ch]">
              Qaysi dars bosqichida talabalar eng ko‘p savol berib to‘xtaganini ko‘ring va aynan
              o‘sha qismni bir zumda matn orqali yangilang.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lessons.map((lesson) => {
              const av = avatars.find((a) => a.id === lesson.avatarId) ?? avatars[0];
              const hotspots = getStepHotspotRanking(lesson);
              const topHotspot = hotspots[0];

              return (
                <article
                  key={lesson.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                      <img
                        src={lesson.customAvatarUrl || av?.avatarImageUrl}
                        alt={lesson.customAvatarName || av?.name || 'Ustoz'}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#0284C7] truncate">
                          {lesson.subject} · {lesson.level}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {lesson.customAvatarName || av?.name}
                        </p>
                      </div>
                    </div>

                    <h3 className="text-base font-semibold text-[#0F172A] mt-3 leading-snug">
                      {lesson.title}
                    </h3>

                    <div className="mt-3 space-y-1.5 text-xs text-slate-600 tabular-nums">
                      <p className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                        <span>
                          Video yozuv: {lesson.traditionalFilmingMinutes} daq → Yig‘ish:{' '}
                          <strong className="text-[#0F172A]">{lesson.aiGenerationSeconds}s</strong>
                        </span>
                      </p>
                      {topHotspot && (
                        <p className="flex items-start gap-1.5">
                          <BarChart3 className="w-3.5 h-3.5 text-[#0284C7] shrink-0 mt-0.5" />
                          <span>
                            Eng ko‘p savol tushgan qism: “{topHotspot.title}” (
                            <strong className="text-[#0F172A]">
                              {topHotspot.hotspotQuestionCount} ta savol
                            </strong>
                            )
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {lesson.steps.length} bosqich · v{lesson.version}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectLessonForClassroom(lesson.id)}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Darsxonada ochish
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
