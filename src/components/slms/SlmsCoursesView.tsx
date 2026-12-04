import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Circle, FileText, HelpCircle, MapPin } from 'lucide-react';
import {
  localizeCourseMeta,
  localizeModuleMeta,
  SLMS_TEXT,
  type SlmsLang,
} from '../../i18n/slmsTranslations';
import type { SlmsCourse } from '../../types/slms';
import { computeCourseProgress } from '../../utils/slmsMetrics';

interface SlmsCoursesViewProps {
  lang: SlmsLang;
  courses: SlmsCourse[];
  selectedCourseId: string;
  onSelectCourse: (courseId: string) => void;
  onToggleModuleComplete: (courseId: string, moduleId: string) => Promise<void>;
  onAnswerModuleQuiz: (courseId: string, moduleId: string, optionIdx: number) => Promise<void>;
}

export const SlmsCoursesView: React.FC<SlmsCoursesViewProps> = ({
  lang,
  courses,
  selectedCourseId,
  onSelectCourse,
  onToggleModuleComplete,
  onAnswerModuleQuiz,
}) => {
  const t = SLMS_TEXT[lang];
  const activeCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0];
  const [busyModuleId, setBusyModuleId] = useState<string | null>(null);
  const [openedResourceId, setOpenedResourceId] = useState<string | null>(null);

  if (!activeCourse) return null;

  const progress = computeCourseProgress(activeCourse.modules);
  const activeCourseLoc = localizeCourseMeta(
    activeCourse.id,
    {
      title: activeCourse.title,
      instructorRole: activeCourse.instructorRole,
      scheduleSummary: activeCourse.scheduleSummary,
      room: activeCourse.room,
    },
    lang
  );

  const handleToggle = async (moduleId: string) => {
    setBusyModuleId(moduleId);
    try {
      await onToggleModuleComplete(activeCourse.id, moduleId);
    } finally {
      setBusyModuleId(null);
    }
  };

  const handleQuiz = async (moduleId: string, optionIdx: number) => {
    setBusyModuleId(moduleId);
    try {
      await onAnswerModuleQuiz(activeCourse.id, moduleId, optionIdx);
    } finally {
      setBusyModuleId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Course List */}
      <div className="lg:col-span-4 space-y-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <h2 className="font-display text-base font-bold text-slate-900 mb-3">
            {t.courses.sidebarTitle(courses.length)}
          </h2>
          <div className="space-y-2">
            {courses.map((course) => {
              const p = computeCourseProgress(course.modules);
              const isSelected = course.id === activeCourse.id;
              const loc = localizeCourseMeta(
                course.id,
                {
                  title: course.title,
                  instructorRole: course.instructorRole,
                  scheduleSummary: course.scheduleSummary,
                  room: course.room,
                },
                lang
              );
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => onSelectCourse(course.id)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1D4ED8]/5 border-[#1D4ED8] text-slate-900'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                      {course.code}
                    </span>
                    <span className="font-mono-tabular">
                      {course.credits} {t.courses.creditsLabel}
                    </span>
                  </div>
                  <p className="text-sm font-semibold mt-1 leading-snug">{loc.title}</p>
                  <p className="text-xs text-slate-500 mt-1">{course.instructorName}</p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1D4ED8] rounded-full transition-all"
                        style={{ width: `${p.percent}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-mono-tabular text-slate-500">
                      {p.percent}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Selected Course Workspace */}
      <div className="lg:col-span-8 space-y-5">
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <p className="text-xs font-mono-tabular text-[#1D4ED8] font-semibold">
                {activeCourse.code} · {activeCourse.credits} {t.courses.creditsLabel} ·{' '}
                {activeCourse.semester}
                {t.courses.semesterSuffix}
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                {activeCourseLoc.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span>{activeCourseLoc.scheduleSummary}</span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {activeCourseLoc.room}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="w-11 h-11 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                <img
                  src={activeCourse.instructorPhotoUrl}
                  alt={activeCourse.instructorName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {activeCourse.instructorName}
                </p>
                <p className="text-xs text-slate-500">{activeCourseLoc.instructorRole}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
                {t.courses.masteryLabel}
              </span>
              <div className="flex-1 max-w-xs h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
              <span className="text-xs font-mono-tabular font-semibold text-slate-800">
                {progress.completedCount}/{progress.totalCount} ({progress.percent}%)
              </span>
            </div>
          </div>
        </section>

        {/* Modules List */}
        <div className="space-y-4">
          {activeCourse.modules.map((mod) => {
            const isBusy = busyModuleId === mod.id;
            const isResourceOpen = openedResourceId === mod.id;
            const modLoc = localizeModuleMeta(
              mod.id,
              {
                title: mod.title,
                summary: mod.summary,
                quiz: mod.quiz
                  ? {
                      question: mod.quiz.question,
                      options: mod.quiz.options,
                      explanation: mod.quiz.explanation,
                    }
                  : undefined,
              },
              lang
            );
            const quiz = mod.quiz;
            const answeredCorrect =
              quiz && quiz.answeredIndex !== undefined && quiz.answeredIndex === quiz.correctIndex;

            return (
              <article
                key={mod.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular font-semibold text-slate-700">
                        {lang === 'en' ? `${t.courses.weekSuffix} ${mod.week}` : `${mod.week}-${t.courses.weekSuffix}`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{t.lessonTypes[mod.type]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {mod.durationMinutes} {t.courses.minutesShort}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          mod.completed ? 'text-emerald-700' : 'text-slate-600'
                        }`}
                      >
                        {mod.completed ? t.courses.statusDone : t.courses.statusActive}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900 mt-1">
                      {modLoc.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggle(mod.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                      mod.completed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {mod.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-400" />
                    )}
                    <span>{mod.completed ? t.courses.btnDone : t.courses.btnMarkDone}</span>
                  </button>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{modLoc.summary}</p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-500">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-700">{t.courses.keyConcepts}</span>
                    {mod.keyConcepts.map((concept, idx) => (
                      <React.Fragment key={concept}>
                        {idx > 0 && <span aria-hidden="true">·</span>}
                        <span>{concept}</span>
                      </React.Fragment>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpenedResourceId(isResourceOpen ? null : mod.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{mod.resourceName}</span>
                  </button>
                </div>

                {isResourceOpen && (
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1.5">
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <BookOpen className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      <span>{t.courses.lectureSummaryTitle(mod.resourceName)}</span>
                    </div>
                    <p className="leading-relaxed">
                      {modLoc.summary} ({mod.keyConcepts.join(', ')})
                    </p>
                  </div>
                )}

                {quiz && (
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                      <HelpCircle className="w-4 h-4 text-[#1D4ED8]" />
                      <span>{t.courses.quizTitle}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-900">
                      {modLoc.quiz?.question ?? quiz.question}
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {(modLoc.quiz?.options ?? quiz.options).map((opt, idx) => {
                        const isChosen = quiz.answeredIndex === idx;
                        const isRight = idx === quiz.correctIndex;
                        let style =
                          'bg-white border-slate-200 text-slate-700 hover:bg-slate-50';
                        if (quiz.answeredIndex !== undefined) {
                          if (isRight) {
                            style = 'bg-emerald-50 border-emerald-300 text-emerald-900';
                          } else if (isChosen) {
                            style = 'bg-red-50 border-red-300 text-red-900';
                          }
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleQuiz(mod.id, idx)}
                            className={`text-left px-3.5 py-2.5 text-xs sm:text-sm rounded-lg border transition-colors cursor-pointer ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quiz.answeredIndex !== undefined && (
                      <p
                        className={`text-xs font-medium ${
                          answeredCorrect ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {answeredCorrect ? t.courses.quizCorrectPrefix : t.courses.quizNotePrefix}
                        {modLoc.quiz?.explanation ?? quiz.explanation}
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
