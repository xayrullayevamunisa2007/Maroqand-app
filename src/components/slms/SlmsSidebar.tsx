import React from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { SLMS_TEXT, type SlmsLang } from '../../i18n/slmsTranslations';
import type { SlmsNavSection, StudentProfile } from '../../types/slms';

interface SlmsSidebarProps {
  lang: SlmsLang;
  activeSection: SlmsNavSection;
  onSelectSection: (section: SlmsNavSection) => void;
  pendingAssignmentsCount: number;
  student: StudentProfile;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ICONS: Record<SlmsNavSection, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  courses: BookOpen,
  schedule: CalendarDays,
  assignments: CheckSquare,
  grades: Award,
  attendance: ClipboardCheck,
  activity: Users,
  curriculum: FileText,
};

const NAV_ORDER: SlmsNavSection[] = [
  'dashboard',
  'courses',
  'schedule',
  'assignments',
  'grades',
  'attendance',
  'activity',
  'curriculum',
];

export const SlmsSidebar: React.FC<SlmsSidebarProps> = ({
  lang,
  activeSection,
  onSelectSection,
  pendingAssignmentsCount,
  student,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) => {
  const t = SLMS_TEXT[lang];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F172A] text-slate-200 w-[256px] border-r border-slate-800">
      {/* Brand Lockup */}
      <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#1D4ED8] flex items-center justify-center text-white shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-display font-bold text-sm text-white truncate">{t.brandName}</p>
            <p className="text-[11px] text-slate-400 truncate">{t.brandSub}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={t.sidebar.closeMenu}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="LMS Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ORDER.map((id) => {
          const Icon = NAV_ICONS[id];
          const active = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelectSection(id);
                onCloseMobile();
              }}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.nav[id]}</span>
              </span>
              {id === 'assignments' && pendingAssignmentsCount > 0 && (
                <span
                  className={`font-mono-tabular text-xs px-1.5 py-0.5 rounded ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-800 text-sky-300'
                  }`}
                >
                  {pendingAssignmentsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Student Footer */}
      <div className="p-4 border-t border-slate-800 space-y-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-800 border border-slate-700 shrink-0 flex items-center justify-center text-xs font-bold text-slate-300">
            <img
              src={student.photoUrl}
              alt={student.fullName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{student.fullName}</p>
            <p className="text-[11px] font-mono-tabular text-slate-400 truncate">
              {student.group} · {student.studentCode}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/70 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{t.sidebar.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
