import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import {
  localizeCourseTitle,
  SLMS_TEXT,
  type SlmsLang,
} from '../../i18n/slmsTranslations';
import type { AttendanceRecord, GradeRecord, SlmsCourse } from '../../types/slms';
import {
  calculateAttendanceSummary,
  calculateGpaAndCredits,
  scoreToUzbekGrade,
} from '../../utils/slmsMetrics';

export const SlmsGradesView: React.FC<{ lang: SlmsLang; grades: GradeRecord[] }> = ({
  lang,
  grades,
}) => {
  const t = SLMS_TEXT[lang];
  const [semesterFilter, setSemesterFilter] = useState<'all' | 1 | 2>('all');
  const summary = calculateGpaAndCredits(grades, semesterFilter);
  const rows =
    semesterFilter === 'all' ? grades : grades.filter((g) => g.semester === semesterFilter);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900">{t.grades.title}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.grades.subtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label={t.grades.title}
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0"
        >
          {[
            { id: 'all' as const, label: t.grades.semAll },
            { id: 2 as const, label: t.grades.sem2 },
            { id: 1 as const, label: t.grades.sem1 },
          ].map((tab) => (
            <button
              key={String(tab.id)}
              type="button"
              role="tab"
              aria-selected={semesterFilter === tab.id}
              onClick={() => setSemesterFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                semesterFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">{t.grades.gpaLabel}</p>
          <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-1">
            {summary.gpa.toFixed(2)}{' '}
            <span className="text-sm font-normal text-slate-400">/ 4.00</span>
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">{t.grades.creditsEarned}</p>
          <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-1">
            {summary.passedCredits} / {summary.totalCredits}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">{t.grades.avgPercent}</p>
          <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-1">
            {summary.averagePercent}%
          </p>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3 px-4 font-semibold">{t.grades.colCourse}</th>
                <th className="py-3 px-3 font-semibold text-right">{t.grades.colCredits}</th>
                <th className="py-3 px-3 font-semibold text-right">{t.grades.colCurrent}</th>
                <th className="py-3 px-3 font-semibold text-right">{t.grades.colMidterm}</th>
                <th className="py-3 px-3 font-semibold text-right">{t.grades.colFinal}</th>
                <th className="py-3 px-3 font-semibold text-right">{t.grades.colTotal}</th>
                <th className="py-3 px-4 font-semibold text-right">{t.grades.colGrade}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rows.map((row) => {
                const total = row.currentScore + row.midtermScore + row.finalScore;
                const scale = scoreToUzbekGrade(total);
                return (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-900">
                        <span className="font-mono-tabular text-xs font-semibold text-[#1D4ED8] mr-2">
                          {row.courseCode}
                        </span>
                        {localizeCourseTitle('', row.courseCode, row.courseTitle, lang)}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {lang === 'en'
                          ? `${t.grades.semSuffix} ${row.semester}`
                          : `${row.semester}${t.grades.semSuffix}`}{' '}
                        · {row.instructorName}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-tabular text-slate-700">
                      {row.credits}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-tabular text-slate-700">
                      {row.currentScore}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-tabular text-slate-700">
                      {row.midtermScore}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-tabular text-slate-700">
                      {row.finalScore}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono-tabular font-bold text-slate-900">
                      {scale.totalScore}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold whitespace-nowrap">
                      <span className={scale.passed ? 'text-emerald-700' : 'text-red-700'}>
                        {scale.grade5} ({scale.letter})
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export const SlmsAttendanceView: React.FC<{
  lang: SlmsLang;
  attendance: AttendanceRecord[];
}> = ({ lang, attendance }) => {
  const t = SLMS_TEXT[lang];
  const summary = calculateAttendanceSummary(attendance);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h1 className="font-display text-xl font-bold text-slate-900">{t.attendance.title}</h1>
        <p className="text-sm text-slate-500 mt-1">{t.attendance.subtitle}</p>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-slate-100">
          <div>
            <p className="text-xs text-slate-500">{t.attendance.overall}</p>
            <p className="font-mono-tabular text-xl font-bold text-slate-900 mt-1">
              {summary.attendanceRate}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t.attendance.attendedHours}</p>
            <p className="font-mono-tabular text-xl font-bold text-emerald-700 mt-1">
              {summary.attendedHours} {t.attendance.hoursUnit}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t.attendance.excusedHours}</p>
            <p className="font-mono-tabular text-xl font-bold text-amber-700 mt-1">
              {summary.excusedHours} {t.attendance.hoursUnit}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t.attendance.unexcusedHours}</p>
            <p className="font-mono-tabular text-xl font-bold text-red-700 mt-1">
              {summary.unexcusedHours} {t.attendance.hoursUnit}
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {summary.perCourse.map((c) => (
          <div key={c.courseCode} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-900">
                <span className="font-mono-tabular text-xs text-[#1D4ED8] mr-2">
                  {c.courseCode}
                </span>
                {localizeCourseTitle('', c.courseCode, c.courseTitle, lang)}
              </p>
              <span className="font-mono-tabular text-sm font-bold text-slate-900">
                {c.attendanceRate}%
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${c.warning ? 'bg-amber-500' : 'bg-emerald-600'}`}
                style={{ width: `${c.attendanceRate}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 font-mono-tabular">
              <span>
                {t.attendance.shortPresent}: {c.attendedHours} · {t.attendance.shortExcused}:{' '}
                {c.excusedHours} · {t.attendance.shortAbsent}: {c.unexcusedHours}
              </span>
              {c.warning && (
                <span className="inline-flex items-center gap-1 text-amber-700 font-sans font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {t.attendance.thresholdWarning}
                </span>
              )}
            </div>
          </div>
        ))}
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3 px-4 font-semibold">{t.attendance.colDate}</th>
                <th className="py-3 px-3 font-semibold">{t.attendance.colCourse}</th>
                <th className="py-3 px-3 font-semibold">{t.attendance.colTopicType}</th>
                <th className="py-3 px-3 font-semibold text-right">{t.attendance.colHours}</th>
                <th className="py-3 px-4 font-semibold text-right">{t.attendance.colStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {attendance.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                    {rec.date}
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-mono-tabular text-xs font-semibold text-[#1D4ED8] mr-1.5">
                      {rec.courseCode}
                    </span>
                    <span className="font-medium text-slate-900">
                      {localizeCourseTitle('', rec.courseCode, rec.courseTitle, lang)}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    {rec.topic} ·{' '}
                    <span className="text-xs text-slate-500">{t.lessonTypes[rec.lessonType]}</span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono-tabular text-slate-700">
                    {rec.hours}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        rec.status === 'Qatnashdi'
                          ? 'text-emerald-700'
                          : rec.status === 'Sababli'
                          ? 'text-amber-700'
                          : 'text-red-700'
                      }`}
                    >
                      {rec.status === 'Qatnashdi' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : rec.status === 'Sababli' ? (
                        <Clock className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      {t.attendanceStatuses[rec.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export const SlmsCurriculumView: React.FC<{
  lang: SlmsLang;
  courses: SlmsCourse[];
  onOpenCourse: (courseId: string) => void;
}> = ({ lang, courses, onOpenCourse }) => {
  const t = SLMS_TEXT[lang];
  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);
  const totalModules = courses.reduce((sum, c) => sum + c.modules.length, 0);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900">{t.curriculum.title}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.curriculum.subtitle}</p>
        </div>
        <div className="text-left sm:text-right font-mono-tabular">
          <p className="text-xs text-slate-500">{t.curriculum.totalLoad}</p>
          <p className="text-lg font-bold text-slate-900">
            {totalCredits} {t.dashboard.creditsUnit} · {totalModules} {t.curriculum.modulesUnit}
          </p>
        </div>
      </section>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {courses.map((course) => (
          <div
            key={course.id}
            className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                  {course.code}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {course.credits} {t.dashboard.creditsUnit}
                </span>
                <span aria-hidden="true">·</span>
                <span>{course.instructorName}</span>
                <span aria-hidden="true">·</span>
                <span>{t.curriculum.resourcesCount(course.modules.length)}</span>
              </div>
              <h2 className="font-display text-base font-bold text-slate-900">
                {localizeCourseTitle(course.id, course.code, course.title, lang)}
              </h2>
              <p className="text-xs text-slate-600">
                {t.curriculum.resourcesLabel}{' '}
                {course.modules.map((m) => m.resourceName).join(', ')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenCourse(course.id)}
              className="px-4 py-2 text-xs font-semibold text-[#1D4ED8] bg-[#1D4ED8]/5 hover:bg-[#1D4ED8]/10 border border-[#1D4ED8]/20 rounded-lg transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              {t.curriculum.openMaterials}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
