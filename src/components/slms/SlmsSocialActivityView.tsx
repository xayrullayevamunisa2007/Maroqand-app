import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Search,
  Users,
} from 'lucide-react';
import {
  localizeClubMeta,
  localizeElectiveMeta,
  localizeEventMeta,
  SLMS_TEXT,
  type SlmsLang,
} from '../../i18n/slmsTranslations';
import type {
  ExtracurricularCourseItem,
  SocialEventItem,
  StudentClubItem,
} from '../../types/slms';
import { calculateSocialActivitySummary } from '../../utils/slmsMetrics';

interface SlmsSocialActivityViewProps {
  lang: SlmsLang;
  events: SocialEventItem[];
  electives: ExtracurricularCourseItem[];
  clubs: StudentClubItem[];
  onEventAction: (eventId: string, action: 'toggle-register' | 'checkin') => Promise<void>;
  onElectiveAction: (electiveId: string, action: 'toggle-enroll' | 'advance') => Promise<void>;
  onClubToggle: (clubId: string) => Promise<void>;
}

type ActivityTab = 'all' | 'events' | 'electives' | 'clubs';

export const SlmsSocialActivityView: React.FC<SlmsSocialActivityViewProps> = ({
  lang,
  events,
  electives,
  clubs,
  onEventAction,
  onElectiveAction,
  onClubToggle,
}) => {
  const t = SLMS_TEXT[lang];
  const [activeTab, setActiveTab] = useState<ActivityTab>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const summary = calculateSocialActivitySummary(events, electives, clubs);
  const q = searchQuery.trim().toLowerCase();

  const filteredEvents = events.filter((ev) => {
    if (!q) return true;
    const loc = localizeEventMeta(
      ev.id,
      {
        title: ev.title,
        location: ev.location,
        organizer: ev.organizer,
        description: ev.description,
      },
      lang
    );
    const catLabel = t.activity.eventCategories[ev.category];
    return (
      loc.title.toLowerCase().includes(q) ||
      loc.description.toLowerCase().includes(q) ||
      loc.organizer.toLowerCase().includes(q) ||
      catLabel.toLowerCase().includes(q)
    );
  });

  const filteredElectives = electives.filter((elc) => {
    if (!q) return true;
    const loc = localizeElectiveMeta(
      elc.id,
      { title: elc.title, track: elc.track, description: elc.description },
      lang
    );
    return (
      elc.code.toLowerCase().includes(q) ||
      loc.title.toLowerCase().includes(q) ||
      loc.track.toLowerCase().includes(q) ||
      elc.instructor.toLowerCase().includes(q)
    );
  });

  const filteredClubs = clubs.filter((club) => {
    if (!q) return true;
    const loc = localizeClubMeta(
      club.id,
      {
        name: club.name,
        meetingSchedule: club.meetingSchedule,
        room: club.room,
        description: club.description,
      },
      lang
    );
    const catLabel = t.activity.clubCategories[club.category];
    return (
      loc.name.toLowerCase().includes(q) ||
      loc.description.toLowerCase().includes(q) ||
      club.leadName.toLowerCase().includes(q) ||
      catLabel.toLowerCase().includes(q)
    );
  });

  const showEvents = activeTab === 'all' || activeTab === 'events';
  const showElectives = activeTab === 'all' || activeTab === 'electives';
  const showClubs = activeTab === 'all' || activeTab === 'clubs';

  const totalVisibleCount =
    (showEvents ? filteredEvents.length : 0) +
    (showElectives ? filteredElectives.length : 0) +
    (showClubs ? filteredClubs.length : 0);

  const tierTone =
    summary.tier === 'exemplary'
      ? 'text-emerald-700'
      : summary.tier === 'active'
      ? 'text-[#1D4ED8]'
      : summary.tier === 'moderate'
      ? 'text-amber-700'
      : 'text-slate-600';

  const runAction = async (key: string, fn: () => Promise<void>) => {
    setBusyKey(key);
    try {
      await fn();
    } finally {
      setBusyKey(null);
    }
  };

  const tabs: Array<{ id: ActivityTab; label: string }> = [
    { id: 'all', label: t.activity.tabs.all },
    { id: 'events', label: t.activity.tabs.events },
    { id: 'electives', label: t.activity.tabs.electives },
    { id: 'clubs', label: t.activity.tabs.clubs },
  ];

  return (
    <div className="space-y-6">
      {/* Social Activity Evaluation Overview */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-xl font-bold text-slate-900">{t.activity.title}</h1>
            <p className="text-sm text-slate-500 mt-1">{t.activity.subtitle}</p>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div>
              <p className="text-xs font-medium text-slate-500">{t.activity.overallIndexLabel}</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span
                  data-testid="social-activity-score"
                  className="font-mono-tabular text-3xl font-bold text-slate-900"
                >
                  {summary.totalScore}
                </span>
                <span className="font-mono-tabular text-sm text-slate-400">/ {summary.maxScore}</span>
              </div>
            </div>
            <div className="h-10 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-slate-500">{t.activity.totalHoursLabel}</p>
              <p className="font-mono-tabular text-lg font-bold text-slate-900 mt-1">
                {summary.totalHours} {t.activity.hoursUnit}
              </p>
            </div>
          </div>
        </div>

        {/* 100-pt Evaluation Progress Bar + Tier Status */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className={`font-semibold flex items-center gap-1.5 ${tierTone}`}>
              <Award className="w-4 h-4" />
              <span>{t.activity.tiers[summary.tier]}</span>
            </span>
            <span className="text-slate-500 font-mono-tabular">{t.activity.rubricNote}</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1D4ED8] rounded-full transition-all duration-300"
              style={{ width: `${summary.totalScore}%` }}
            />
          </div>
        </div>

        {/* 3-Part Rubric Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1 border-t border-slate-100">
          <div className="pt-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">{t.activity.eventsPtsLabel}</p>
              <p className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
                {summary.eventsPoints} / {summary.eventsCap}{' '}
                <span className="text-xs font-normal text-slate-500">{t.activity.pointsUnit}</span>
              </p>
            </div>
            <CalendarDays className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          </div>

          <div className="pt-3 sm:border-l sm:border-slate-100 sm:pl-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">{t.activity.electivesPtsLabel}</p>
              <p className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
                {summary.electivesPoints} / {summary.electivesCap}{' '}
                <span className="text-xs font-normal text-slate-500">{t.activity.pointsUnit}</span>
              </p>
            </div>
            <BookOpen className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          </div>

          <div className="pt-3 sm:border-l sm:border-slate-100 sm:pl-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">{t.activity.clubsPtsLabel}</p>
              <p className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
                {summary.clubsPoints} / {summary.clubsCap}{' '}
                <span className="text-xs font-normal text-slate-500">{t.activity.pointsUnit}</span>
              </p>
            </div>
            <Users className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          </div>
        </div>
      </section>

      {/* Filter Tabs + Search */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={t.activity.title}
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.activity.searchPlaceholder}
            aria-label={t.activity.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
          />
        </div>
      </section>

      {/* Empty Search Result */}
      {totalVisibleCount === 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800">{t.activity.emptyTitle}</p>
          <p className="text-xs text-slate-500">{t.activity.emptySub}</p>
        </div>
      )}

      {/* 1. University Events */}
      {showEvents && filteredEvents.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t.activity.eventsSectionTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.activity.eventsSectionSub}</p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#1D4ED8] whitespace-nowrap">
              {summary.eventsPoints} / {summary.eventsCap} {t.activity.pointsUnit}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredEvents.map((ev) => {
              const loc = localizeEventMeta(
                ev.id,
                {
                  title: ev.title,
                  location: ev.location,
                  organizer: ev.organizer,
                  description: ev.description,
                },
                lang
              );
              const busyReg = busyKey === `evt-reg-${ev.id}`;
              const busyCheckin = busyKey === `evt-chk-${ev.id}`;

              return (
                <div
                  key={ev.id}
                  className="py-5 first:pt-4 last:pb-1 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">
                        {t.activity.eventCategories[ev.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{ev.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{loc.location}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                        +{ev.points} {t.activity.pointsUnit}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {ev.hours} {t.activity.hoursUnit}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900">{loc.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
                      {loc.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs pt-0.5">
                      <span className="text-slate-500">{loc.organizer}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      {ev.attended ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{t.activity.statusAttended}</span>
                        </span>
                      ) : ev.registered ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8]">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{t.activity.statusRegistered}</span>
                        </span>
                      ) : (
                        <span className="text-slate-500">{t.activity.statusOpen}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyCheckin}
                      onClick={() => runAction(`evt-chk-${ev.id}`, () => onEventAction(ev.id, 'checkin'))}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        ev.attended
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                      }`}
                    >
                      {ev.attended ? t.activity.btnRevokeAttendance : t.activity.btnConfirmAttendance}
                    </button>

                    {!ev.attended && (
                      <button
                        type="button"
                        disabled={busyReg}
                        onClick={() =>
                          runAction(`evt-reg-${ev.id}`, () => onEventAction(ev.id, 'toggle-register'))
                        }
                        className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {ev.registered ? t.activity.btnCancelEvent : t.activity.btnRegisterEvent}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Extracurricular Study Courses */}
      {showElectives && filteredElectives.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t.activity.electivesSectionTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.activity.electivesSectionSub}</p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#1D4ED8] whitespace-nowrap">
              {summary.electivesPoints} / {summary.electivesCap} {t.activity.pointsUnit}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredElectives.map((elc) => {
              const loc = localizeElectiveMeta(
                elc.id,
                { title: elc.title, track: elc.track, description: elc.description },
                lang
              );
              const pct =
                elc.totalLessons > 0
                  ? Math.round((elc.completedLessons / elc.totalLessons) * 100)
                  : 0;
              const earnedPts =
                elc.enrolled && elc.totalLessons > 0
                  ? Math.round((elc.completedLessons / elc.totalLessons) * elc.maxPoints)
                  : 0;
              const busyEnroll = busyKey === `elc-enr-${elc.id}`;
              const busyAdv = busyKey === `elc-adv-${elc.id}`;

              return (
                <div
                  key={elc.id}
                  className="py-5 first:pt-4 last:pb-1 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                        {elc.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{loc.track}</span>
                      <span aria-hidden="true">·</span>
                      <span>{elc.instructor}</span>
                      <span aria-hidden="true">·</span>
                      <span>{t.activity.electiveFormats[elc.format]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {t.activity.weeklyHoursLabel(elc.weeklyHours)}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900">{loc.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
                      {loc.description}
                    </p>

                    <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                      <div className="flex items-center gap-2.5">
                        <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#1D4ED8] rounded-full transition-all"
                            style={{ width: `${elc.enrolled ? pct : 0}%` }}
                          />
                        </div>
                        <span className="font-mono-tabular text-slate-600">
                          {t.activity.lessonsProgress(elc.completedLessons, elc.totalLessons)}
                        </span>
                      </div>
                      <span className="font-mono-tabular font-semibold text-slate-800">
                        {earnedPts} / {elc.maxPoints} {t.activity.pointsUnit}
                      </span>
                      <span className={elc.enrolled ? 'font-semibold text-emerald-700' : 'text-slate-500'}>
                        {elc.enrolled ? t.activity.statusEnrolled : t.activity.statusAvailable}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {elc.enrolled && elc.completedLessons < elc.totalLessons && (
                      <button
                        type="button"
                        disabled={busyAdv}
                        onClick={() =>
                          runAction(`elc-adv-${elc.id}`, () => onElectiveAction(elc.id, 'advance'))
                        }
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {t.activity.btnCompleteLesson}
                      </button>
                    )}

                    {elc.enrolled && elc.completedLessons >= elc.totalLessons && (
                      <span className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{t.activity.btnCompletedAll}</span>
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={busyEnroll}
                      onClick={() =>
                        runAction(`elc-enr-${elc.id}`, () =>
                          onElectiveAction(elc.id, 'toggle-enroll')
                        )
                      }
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        elc.enrolled
                          ? 'text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200'
                          : 'text-white bg-[#1D4ED8] hover:bg-[#1E40AF]'
                      }`}
                    >
                      {elc.enrolled ? t.activity.btnLeaveCourse : t.activity.btnEnrollCourse}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Student Clubs Directory */}
      {showClubs && filteredClubs.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t.activity.clubsSectionTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.activity.clubsSectionSub}</p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#1D4ED8] whitespace-nowrap">
              {summary.clubsPoints} / {summary.clubsCap} {t.activity.pointsUnit}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredClubs.map((club) => {
              const loc = localizeClubMeta(
                club.id,
                {
                  name: club.name,
                  meetingSchedule: club.meetingSchedule,
                  room: club.room,
                  description: club.description,
                },
                lang
              );
              const busyClub = busyKey === `clb-${club.id}`;

              return (
                <div
                  key={club.id}
                  className="py-5 first:pt-4 last:pb-1 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">
                        {t.activity.clubCategories[club.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{loc.meetingSchedule}</span>
                      <span aria-hidden="true">·</span>
                      <span>{loc.room}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{t.activity.membersCount(club.memberCount)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular font-semibold text-[#1D4ED8]">
                        +{club.points} {t.activity.pointsUnit}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-slate-900">{loc.name}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
                      {loc.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs pt-0.5">
                      <span className="text-slate-500">
                        {t.activity.leadLabel} {club.leadName}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      {club.joined ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{t.activity.statusMember}</span>
                        </span>
                      ) : (
                        <span className="text-slate-500">{t.activity.statusNotMember}</span>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0">
                    <button
                      type="button"
                      disabled={busyClub}
                      onClick={() => runAction(`clb-${club.id}`, () => onClubToggle(club.id))}
                      className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        club.joined
                          ? 'text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200'
                          : 'text-white bg-[#1D4ED8] hover:bg-[#1E40AF]'
                      }`}
                    >
                      {club.joined ? t.activity.btnLeaveClub : t.activity.btnJoinClub}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
