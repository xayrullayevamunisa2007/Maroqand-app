import React, { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { LanguageSwitcher } from './components/slms/LanguageSwitcher';
import { SlmsAssignmentsView } from './components/slms/SlmsAssignmentsView';
import { SlmsCoursesView } from './components/slms/SlmsCoursesView';
import { SlmsDashboardView } from './components/slms/SlmsDashboardView';
import {
  SlmsAttendanceView,
  SlmsCurriculumView,
  SlmsGradesView,
} from './components/slms/SlmsGradesAndAttendanceView';
import { SlmsLoginView } from './components/slms/SlmsLoginView';
import { SlmsScheduleView } from './components/slms/SlmsScheduleView';
import { SlmsSidebar } from './components/slms/SlmsSidebar';
import { SlmsSocialActivityView } from './components/slms/SlmsSocialActivityView';
import { SLMS_TEXT, type SlmsLang } from './i18n/slmsTranslations';
import type {
  AssignmentItem,
  SlmsNavSection,
  SlmsStoreData,
  StudentProfile,
} from './types/slms';
import {
  slmsAnswerQuiz,
  slmsBootstrap,
  slmsElectiveAction,
  slmsEventAction,
  slmsSubmitAssignment,
  slmsToggleClub,
  slmsToggleModule,
} from './utils/slmsClientApi';

const SESSION_STORAGE_KEY = 'unicore_slms_session_v1';
const LANG_STORAGE_KEY = 'unicore_slms_lang_v1';

export function App() {
  const [lang, setLang] = useState<SlmsLang>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'uz' || saved === 'en' || saved === 'ru') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'uz';
  });

  const [store, setStore] = useState<SlmsStoreData | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return true;
      return Boolean(localStorage.getItem(SESSION_STORAGE_KEY));
    } catch {
      return false;
    }
  });
  const [sessionStudent, setSessionStudent] = useState<StudentProfile | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as StudentProfile) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string>('');
  const [activeSection, setActiveSection] = useState<SlmsNavSection>('dashboard');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('crs-netsec');
  const [assignmentModal, setAssignmentModal] = useState<AssignmentItem | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const t = SLMS_TEXT[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const fetchBootstrap = async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await slmsBootstrap();
      setStore(data);
      if (data.courses.length > 0 && !data.courses.some((c) => c.id === selectedCourseId)) {
        setSelectedCourseId(data.courses[0].id);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : t.login.errNetwork);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchBootstrap();
  }, []);

  const handleLoginSuccess = (student: StudentProfile) => {
    setSessionStudent(student);
    setIsAuthenticated(true);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(student));
    } catch {
      // Ignore storage quota issues
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setSessionStudent(null);
    setActiveSection('dashboard');
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleToggleModuleComplete = async (courseId: string, moduleId: string) => {
    const data = await slmsToggleModule(courseId, moduleId);
    setStore((prev) => (prev ? { ...prev, courses: data.courses } : prev));
  };

  const handleAnswerModuleQuiz = async (
    courseId: string,
    moduleId: string,
    selectedIndex: number
  ) => {
    const data = await slmsAnswerQuiz(courseId, moduleId, selectedIndex);
    setStore((prev) => (prev ? { ...prev, courses: data.courses } : prev));
  };

  const handleSubmitAssignment = async (
    assignmentId: string,
    payload: { submissionText: string; submissionUrl: string; fileName: string }
  ) => {
    const data = await slmsSubmitAssignment(assignmentId, { ...payload, lang });
    setStore((prev) => (prev ? { ...prev, assignments: data.assignments } : prev));
  };

  const handleEventAction = async (
    eventId: string,
    action: 'toggle-register' | 'checkin'
  ) => {
    const data = await slmsEventAction(eventId, action);
    setStore((prev) => (prev ? { ...prev, events: data.events } : prev));
  };

  const handleElectiveAction = async (
    electiveId: string,
    action: 'toggle-enroll' | 'advance'
  ) => {
    const data = await slmsElectiveAction(electiveId, action);
    setStore((prev) => (prev ? { ...prev, electives: data.electives } : prev));
  };

  const handleClubToggle = async (clubId: string) => {
    const data = await slmsToggleClub(clubId);
    setStore((prev) => (prev ? { ...prev, clubs: data.clubs } : prev));
  };

  if (!isAuthenticated) {
    return <SlmsLoginView lang={lang} onChangeLang={setLang} onSuccess={handleLoginSuccess} />;
  }

  if (isLoading || !store) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-md w-full text-center space-y-3">
          {loadError ? (
            <>
              <p className="text-sm font-semibold text-red-700">{loadError}</p>
              <button
                type="button"
                onClick={() => void fetchBootstrap()}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
              >
                {t.retry}
              </button>
            </>
          ) : (
            <p className="text-sm font-medium text-slate-600">{t.loading}</p>
          )}
        </div>
      </div>
    );
  }

  const activeStudent = sessionStudent ?? store.student;
  const pendingCount = store.assignments.filter((a) => a.status === 'Kutilmoqda').length;

  const openCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    setActiveSection('courses');
  };

  const openAssignmentModal = (item: AssignmentItem | null) => {
    setAssignmentModal(item);
    if (item) setActiveSection('assignments');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      <SlmsSidebar
        lang={lang}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        pendingAssignmentsCount={pendingCount}
        student={activeStudent}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.sidebar.openMenu}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="font-mono-tabular font-semibold text-slate-500 hidden sm:inline whitespace-nowrap">
                {t.domainLabel}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="text-slate-500 hidden md:inline truncate">{t.header.faculty}</span>
              <span className="text-slate-300 hidden md:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">{t.nav[activeSection]}</span>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-mono-tabular text-slate-600 whitespace-nowrap hidden md:inline">
              {t.header.semesterLabel}
            </span>
            <span className="text-slate-300 hidden md:inline" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-mono-tabular font-semibold text-[#1D4ED8] whitespace-nowrap hidden sm:inline">
              {activeStudent.studentCode}
            </span>
            <LanguageSwitcher lang={lang} onChange={setLang} variant="light" />
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto">
          {activeSection === 'dashboard' && (
            <SlmsDashboardView
              lang={lang}
              student={activeStudent}
              courses={store.courses}
              schedule={store.schedule}
              assignments={store.assignments}
              grades={store.grades}
              attendance={store.attendance}
              announcements={store.announcements}
              events={store.events}
              electives={store.electives}
              clubs={store.clubs}
              onNavigate={setActiveSection}
              onOpenCourse={openCourse}
              onOpenAssignmentSubmit={openAssignmentModal}
            />
          )}

          {activeSection === 'courses' && (
            <SlmsCoursesView
              lang={lang}
              courses={store.courses}
              selectedCourseId={selectedCourseId}
              onSelectCourse={setSelectedCourseId}
              onToggleModuleComplete={handleToggleModuleComplete}
              onAnswerModuleQuiz={handleAnswerModuleQuiz}
            />
          )}

          {activeSection === 'schedule' && (
            <SlmsScheduleView lang={lang} schedule={store.schedule} onOpenCourse={openCourse} />
          )}

          {activeSection === 'assignments' && (
            <SlmsAssignmentsView
              lang={lang}
              assignments={store.assignments}
              activeAssignmentModal={assignmentModal}
              onOpenModal={setAssignmentModal}
              onSubmitAssignment={handleSubmitAssignment}
            />
          )}

          {activeSection === 'grades' && <SlmsGradesView lang={lang} grades={store.grades} />}

          {activeSection === 'attendance' && (
            <SlmsAttendanceView lang={lang} attendance={store.attendance} />
          )}

          {activeSection === 'activity' && (
            <SlmsSocialActivityView
              lang={lang}
              events={store.events}
              electives={store.electives}
              clubs={store.clubs}
              onEventAction={handleEventAction}
              onElectiveAction={handleElectiveAction}
              onClubToggle={handleClubToggle}
            />
          )}

          {activeSection === 'curriculum' && (
            <SlmsCurriculumView lang={lang} courses={store.courses} onOpenCourse={openCourse} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
