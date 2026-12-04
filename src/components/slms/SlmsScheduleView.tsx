import React, { useState } from 'react';
import { CalendarDays, MapPin, User } from 'lucide-react';
import { localizeCourseTitle, SLMS_TEXT, type SlmsLang } from '../../i18n/slmsTranslations';
import type { DayOfWeekUz, ScheduleSlot } from '../../types/slms';

interface SlmsScheduleViewProps {
  lang: SlmsLang;
  schedule: ScheduleSlot[];
  onOpenCourse: (courseId: string) => void;
}

const WEEK_DAYS: DayOfWeekUz[] = [
  'Dushanba',
  'Seshanba',
  'Chorshanba',
  'Payshanba',
  'Juma',
  'Shanba',
];

const DAYS: Array<'Barcha kunlar' | DayOfWeekUz> = ['Barcha kunlar', ...WEEK_DAYS];

export const SlmsScheduleView: React.FC<SlmsScheduleViewProps> = ({
  lang,
  schedule,
  onOpenCourse,
}) => {
  const t = SLMS_TEXT[lang];
  const [selectedDay, setSelectedDay] = useState<'Barcha kunlar' | DayOfWeekUz>('Barcha kunlar');

  const visibleDays: DayOfWeekUz[] =
    selectedDay === 'Barcha kunlar' ? WEEK_DAYS : [selectedDay];

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">{t.schedule.title}</h1>
            <p className="text-sm text-slate-500 mt-1">{t.schedule.subtitle}</p>
          </div>

          <div
            role="tablist"
            aria-label={t.schedule.title}
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full"
          >
            {DAYS.map((day) => {
              const label = day === 'Barcha kunlar' ? t.schedule.allDays : t.days[day];
              return (
                <button
                  key={day}
                  type="button"
                  role="tab"
                  aria-selected={selectedDay === day}
                  onClick={() => setSelectedDay(day)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    selectedDay === day
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visibleDays.map((day) => {
          const daySlots = schedule
            .filter((s) => s.dayOfWeek === day)
            .sort((a, b) => a.pairNumber - b.pairNumber);

          return (
            <section
              key={day}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-[#1D4ED8]" />
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {t.days[day]}
                  </h2>
                </div>
                <span className="text-xs font-mono-tabular text-slate-500">
                  {t.schedule.sessionsCount(daySlots.length)}
                </span>
              </div>

              {daySlots.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">{t.schedule.noClasses}</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {daySlots.map((slot) => (
                    <div key={slot.id} className="py-4 first:pt-3 last:pb-1 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                          {lang === 'en'
                            ? `${t.schedule.pairSuffix} ${slot.pairNumber}`
                            : `${slot.pairNumber}${t.schedule.pairSuffix}`}{' '}
                          · {slot.startTime}–{slot.endTime}
                        </span>
                        <span className="text-slate-600 font-medium">
                          {t.lessonTypes[slot.lessonType]}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenCourse(slot.courseId)}
                        className="text-left text-sm font-semibold text-slate-900 hover:text-[#1D4ED8] transition-colors cursor-pointer"
                      >
                        {slot.courseCode} ·{' '}
                        {localizeCourseTitle(
                          slot.courseId,
                          slot.courseCode,
                          slot.courseTitle,
                          lang
                        )}
                      </button>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          {slot.instructorName}
                        </span>
                        <span className="flex items-center gap-1 font-mono-tabular">
                          <MapPin className="w-3.5 h-3.5" />
                          {t.schedule.roomLabel} {slot.room}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
