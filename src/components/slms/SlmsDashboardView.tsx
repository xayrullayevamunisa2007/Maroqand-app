import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock,
  FileCheck2,
  Megaphone,
  Users,
} from 'lucide-react';
import {
  localizeAnnouncement,
  localizeAssignmentMeta,
  localizeCourseTitle,
  SLMS_TEXT,
  type SlmsLang,
} from '../../i18n/slmsTranslations';
import type {
  AnnouncementItem,
  AssignmentItem,
  AttendanceRecord,
  ExtracurricularCourseItem,
  GradeRecord,
  ScheduleSlot,
  SlmsCourse,
  SlmsNavSection,
  SocialEventItem,
  StudentClubItem,
  StudentProfile,
} from '../../types/slms';
import {
  calculateAttendanceSummary,
  calculateGpaAndCredits,
  calculateSocialActivitySummary,
  computeCourseProgress,
} from '../../utils/slmsMetrics';

interface SlmsDashboardViewProps {
  lang: SlmsLang;
  student: StudentProfile;
  courses: SlmsCourse[];
  schedule: ScheduleSlot[];
  assignments: AssignmentItem[];
  grades: GradeRecord[];
  attendance: AttendanceRecord[];
  announcements: AnnouncementItem[];
  events?: SocialEventItem[];
  electives?: ExtracurricularCourseItem[];
  clubs?: StudentClubItem[];
  onNavigate: (section: SlmsNavSection) => void;
  onOpenCourse: (courseId: string) => void;
  onOpenAssignmentSubmit: (assignment: AssignmentItem) => void;
}

export const SlmsDashboardView: React.FC<SlmsDashboardViewProps> = ({
  lang,
  student,
  courses,
  schedule,
  assignments,
  grades,
  attendance,
  announcements,
  events = [],
  electives = [],
  clubs = [],
  onNavigate,
  onOpenCourse,
  onOpenAssignmentSubmit,
}) => {
  const t = SLMS_TEXT[lang];
  const gpaSummary = calculateGpaAndCredits(grades, 'all');
  const sem2Gpa = calculateGpaAndCredits(grades, 2);
  const attendanceSummary = calculateAttendanceSummary(attendance);
  const socialSummary = calculateSocialActivitySummary(events, electives, clubs);
  const pendingAssignments = assignments.filter((a) => a.status === 'Kutilmoqda');
  const upcomingClasses = schedule.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Student Academic Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <p className="text-xs font-medium text-slate-500">{t.dashboard.studentMeta}</p>
          <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
            {t.dashboard.welcomePrefix} {student.fullName}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {t.dashboard.programPrefix} · {t.dashboard.groupLabel}:{' '}
            <span className="font-mono-tabular font-semibold text-slate-800">{student.group}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.dashboard.goCourses}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('schedule')}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.dashboard.goSchedule}
          </button>
        </div>
      </section>

      {/* 4-Column Academic KPI Strip */}
      <section
        aria-label={t.dashboard.kpiGpa}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">{t.dashboard.kpiGpa}</p>
          <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-2">
            {gpaSummary.gpa.toFixed(2)}{' '}
            <span className="text-sm font-normal text-slate-400">/ 4.00</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {t.dashboard.kpiGpaSub(sem2Gpa.averagePercent)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">{t.dashboard.kpiCredits}</p>
          <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-2">
            {gpaSummary.passedCredits}{' '}
            <span className="text-sm font-normal text-slate-400">
              / {gpaSummary.totalCredits} {t.dashboard.kpiCreditsUnit}
            </span>
          </p>
          <p className="text-xs text-emerald-700 mt-1">{t.dashboard.kpiCreditsSub}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">{t.dashboard.kpiAttendance}</p>
          <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-2">
            {attendanceSummary.attendanceRate}%
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono-tabular">
            {t.dashboard.kpiAttendanceSub(
              attendanceSummary.attendedHours,
              attendanceSummary.totalHours
            )}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">{t.dashboard.kpiAssignments}</p>
          <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-2">
            {pendingAssignments.length}
            {t.dashboard.kpiCountSuffix ? ` ${t.dashboard.kpiCountSuffix}` : ''}
          </p>
          <p className="text-xs text-amber-700 mt-1">
            {pendingAssignments.length > 0
              ? t.dashboard.kpiAssignmentsDue
              : t.dashboard.kpiAssignmentsDone}
          </p>
        </div>
      </section>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Active Courses */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#1D4ED8]" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {t.dashboard.currentCourses}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{t.dashboard.viewAll}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {courses.map((course) => {
                const progress = computeCourseProgress(course.modules);
                const courseTitle = localizeCourseTitle(
                  course.id,
                  course.code,
                  course.title,
                  lang
                );
                return (
                  <div
                    key={course.id}
                    className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                          {course.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {course.credits} {t.dashboard.creditsUnit}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{course.instructorName}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 mt-1 truncate">
                        {courseTitle}
                      </h3>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="w-36 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1D4ED8] rounded-full transition-all"
                            style={{ width: `${progress.percent}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono-tabular text-slate-500">
                          {t.dashboard.modulesProgress(
                            progress.completedCount,
                            progress.totalCount,
                            progress.percent
                          )}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenCourse(course.id)}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      {t.dashboard.openModules}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Upcoming Classes */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#1D4ED8]" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {t.dashboard.schedulePreview}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{t.dashboard.fullSchedule}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 pr-3 font-medium">{t.dashboard.colDayTime}</th>
                    <th className="py-2.5 pr-3 font-medium">{t.dashboard.colSubject}</th>
                    <th className="py-2.5 pr-3 font-medium">{t.dashboard.colType}</th>
                    <th className="py-2.5 text-right font-medium">{t.dashboard.colRoom}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {upcomingClasses.map((slot) => (
                    <tr key={slot.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <p className="font-medium text-slate-900">{t.days[slot.dayOfWeek]}</p>
                        <p className="text-xs font-mono-tabular text-slate-500">
                          {slot.startTime}–{slot.endTime}
                        </p>
                      </td>
                      <td className="py-3 pr-3">
                        <p className="font-medium text-slate-900">
                          {localizeCourseTitle(
                            slot.courseId,
                            slot.courseCode,
                            slot.courseTitle,
                            lang
                          )}
                        </p>
                        <p className="text-xs text-slate-500">{slot.instructorName}</p>
                      </td>
                      <td className="py-3 pr-3 text-xs text-slate-600 whitespace-nowrap">
                        {t.lessonTypes[slot.lessonType]}
                      </td>
                      <td className="py-3 text-right font-mono-tabular text-xs font-semibold text-slate-700 whitespace-nowrap">
                        {slot.room}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right 5 Cols: Pending Assignments & Announcements */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#1D4ED8]" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {t.dashboard.upcomingAssignments}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('assignments')}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                {t.dashboard.viewAll}
              </button>
            </div>

            {pendingAssignments.length === 0 ? (
              <p className="text-sm text-slate-600 py-4">{t.dashboard.allSubmittedMsg}</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingAssignments.map((item) => {
                  const loc = localizeAssignmentMeta(
                    item.id,
                    { title: item.title, description: item.description },
                    lang
                  );
                  return (
                    <div key={item.id} className="py-4 first:pt-1 last:pb-1 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-mono-tabular font-semibold text-slate-700">
                          {item.courseCode} · {t.dashboard.maxScorePrefix}: {item.maxScore}
                        </span>
                        <span className="flex items-center gap-1 text-amber-700 font-mono-tabular">
                          <Clock className="w-3.5 h-3.5" />
                          {item.dueDate}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900">{loc.title}</h3>
                      <button
                        type="button"
                        onClick={() => onOpenAssignmentSubmit(item)}
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors cursor-pointer"
                      >
                        {t.dashboard.uploadAssignment}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Social Activity Evaluation Summary */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#1D4ED8]" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {t.dashboard.socialCardTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('activity')}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>{t.dashboard.socialOpenBtn}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">{t.dashboard.socialScoreLabel}</p>
                <p className="font-mono-tabular text-2xl font-bold text-slate-900 mt-0.5">
                  {socialSummary.totalScore}{' '}
                  <span className="text-sm font-normal text-slate-400">/ 100</span>
                </p>
              </div>
              <span className="text-xs font-semibold text-[#1D4ED8]">
                {t.activity.tiers[socialSummary.tier]}
              </span>
            </div>

            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1D4ED8] rounded-full transition-all"
                style={{ width: `${socialSummary.totalScore}%` }}
              />
            </div>

            <p className="text-xs text-slate-500">
              {t.dashboard.socialSummaryCounts(events.length, electives.length, clubs.length)}
            </p>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Megaphone className="w-4 h-4 text-[#1D4ED8]" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t.dashboard.announcementsTitle}
              </h2>
            </div>

            <div className="divide-y divide-slate-100">
              {announcements.map((ann) => {
                const loc = localizeAnnouncement(
                  ann.id,
                  { title: ann.title, source: ann.source, summary: ann.summary },
                  lang
                );
                return (
                  <article key={ann.id} className="py-3.5 first:pt-0 last:pb-0">
                    <p className="text-xs text-slate-500">
                      {loc.source} · <span className="font-mono-tabular">{ann.date}</span>
                    </p>
                    <h3 className="text-sm font-semibold text-slate-900 mt-1">{loc.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{loc.summary}</p>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
