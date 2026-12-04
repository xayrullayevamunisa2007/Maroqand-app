import { INITIAL_SLMS_SEED_DATA } from '../data/slmsSeed';
import type { SlmsLang } from '../i18n/slmsTranslations';
import type {
  AssignmentItem,
  ExtracurricularCourseItem,
  SlmsCourse,
  SlmsStoreData,
  SocialEventItem,
  StudentClubItem,
  StudentProfile,
} from '../types/slms';
import { validateAssignmentSubmission, validateLoginCredentials } from './slmsMetrics';

export const SLMS_LOCAL_STORE_KEY = 'unicore_slms_local_store_v2';

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

let forcedStaticFallback = false;

export function resetStaticFallbackForTests(): void {
  forcedStaticFallback = false;
}

function getBrowserStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Ignore storage access restriction
  }
  return null;
}

export function isStaticOnlyEnvironment(): boolean {
  if (forcedStaticFallback) return true;
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    if (metaEnv?.VITE_STATIC_PAGES === 'true') {
      return true;
    }
    if (typeof window !== 'undefined') {
      const host = window.location.hostname.toLowerCase();
      if (
        host.endsWith('.github.io') ||
        host.endsWith('.vercel.app') ||
        host.endsWith('.netlify.app') ||
        host.endsWith('.pages.dev') ||
        window.location.protocol === 'file:'
      ) {
        return true;
      }
    }
  } catch {
    // Fallback cleanly
  }
  return false;
}

export function readLocalSlmsStore(storage: StorageLike | null = getBrowserStorage()): SlmsStoreData {
  if (!storage) {
    return structuredClone(INITIAL_SLMS_SEED_DATA);
  }
  try {
    const raw = storage.getItem(SLMS_LOCAL_STORE_KEY);
    if (!raw) {
      const seed = structuredClone(INITIAL_SLMS_SEED_DATA);
      storage.setItem(SLMS_LOCAL_STORE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as SlmsStoreData;
    if (
      !parsed ||
      !Array.isArray(parsed.courses) ||
      !Array.isArray(parsed.events) ||
      !Array.isArray(parsed.electives) ||
      !Array.isArray(parsed.clubs) ||
      !parsed.student ||
      parsed.student.studentCode.startsWith('CSU-') ||
      parsed.student.photoUrl.startsWith('/src/')
    ) {
      throw new Error('Migrate static store');
    }
    return parsed;
  } catch {
    const seed = structuredClone(INITIAL_SLMS_SEED_DATA);
    try {
      storage.setItem(SLMS_LOCAL_STORE_KEY, JSON.stringify(seed));
    } catch {
      // Ignore quota errors
    }
    return seed;
  }
}

export function writeLocalSlmsStore(
  data: SlmsStoreData,
  storage: StorageLike | null = getBrowserStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(SLMS_LOCAL_STORE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
}

export async function tryApiJson<T>(
  url: string,
  init?: RequestInit,
  fetchImpl: typeof fetch = fetch
): Promise<T | null> {
  if (isStaticOnlyEnvironment()) {
    return null;
  }
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId =
    controller && typeof setTimeout === 'function'
      ? setTimeout(() => controller.abort(), 4500)
      : null;
  try {
    const res = await fetchImpl(url, {
      ...init,
      signal: init?.signal ?? controller?.signal,
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();

    // Any static host / SPA fallback / gateway returning HTML or plain text triggers local mode
    if (!contentType.includes('application/json')) {
      forcedStaticFallback = true;
      return null;
    }

    let data: unknown;
    try {
      data = await res.json();
    } catch {
      forcedStaticFallback = true;
      return null;
    }

    if (!res.ok) {
      // Only propagate real client validation errors (400 / 422) from a live Express API
      if (res.status === 400 || res.status === 422) {
        const msg =
          data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
            ? data.error
            : 'Request validation error';
        throw new Error(msg);
      }
      forcedStaticFallback = true;
      return null;
    }

    return data as T;
  } catch (err) {
    // Keep genuine 400/422 validation errors thrown above; fall back to local store for everything else
    if (err instanceof Error && !(err instanceof TypeError) && err.name !== 'AbortError') {
      if (err.message !== 'Failed to fetch' && !err.message.toLowerCase().includes('network')) {
        throw err;
      }
    }
    forcedStaticFallback = true;
    return null;
  } finally {
    if (timeoutId !== null && typeof clearTimeout === 'function') {
      clearTimeout(timeoutId);
    }
  }
}

export async function slmsBootstrap(): Promise<SlmsStoreData> {
  try {
    const remote = await tryApiJson<SlmsStoreData>('./api/slms/bootstrap');
    if (remote && Array.isArray(remote.courses) && remote.student) {
      writeLocalSlmsStore(remote);
      return remote;
    }
  } catch {
    // Always fall back cleanly to local store
  }
  return readLocalSlmsStore();
}

export async function slmsLogin(
  payload: {
    mode?: 'id' | 'hemis';
    studentId?: string;
    password?: string;
    hemisCode?: string;
    lang?: SlmsLang;
    demo?: boolean;
  },
  storage: StorageLike | null = getBrowserStorage(),
  fetchImpl: typeof fetch = fetch
): Promise<{ student: StudentProfile }> {
  const remote = await tryApiJson<{ ok?: boolean; student?: StudentProfile }>(
    './api/slms/login',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    fetchImpl
  );
  if (remote && remote.student && typeof remote.student.studentCode === 'string') {
    return { student: remote.student };
  }

  const store = readLocalSlmsStore(storage);
  if (payload.demo) {
    return { student: store.student };
  }

  const mode = payload.mode === 'hemis' ? 'hemis' : 'id';
  const lang = payload.lang ?? 'uz';
  const studentId = (payload.studentId ?? '').trim();
  const password = (payload.password ?? '').trim();
  const hemisCode = (payload.hemisCode ?? '').trim();

  const check = validateLoginCredentials({ mode, studentId, password, hemisCode }, lang);
  if (!check.valid) {
    const firstMsg = Object.values(check.errors)[0] || 'Invalid credentials';
    throw new Error(firstMsg);
  }

  const updatedStudent: StudentProfile = {
    ...store.student,
    studentCode: mode === 'id' ? studentId.toUpperCase() : store.student.studentCode,
    hemisId: mode === 'hemis' ? hemisCode : store.student.hemisId,
  };
  return { student: updatedStudent };
}

export function applyLocalToggleModule(
  store: SlmsStoreData,
  courseId: string,
  moduleId: string
): SlmsCourse[] {
  const course = store.courses.find((c) => c.id === courseId);
  if (!course) throw new Error('Fan topilmadi.');
  const mod = course.modules.find((m) => m.id === moduleId);
  if (!mod) throw new Error('O‘quv moduli topilmadi.');
  mod.completed = !mod.completed;
  return store.courses;
}

export async function slmsToggleModule(
  courseId: string,
  moduleId: string,
  storage: StorageLike | null = getBrowserStorage()
): Promise<{ courses: SlmsCourse[] }> {
  const remote = await tryApiJson<{ courses: SlmsCourse[] }>(
    `./api/slms/courses/${courseId}/modules/${moduleId}/toggle`,
    { method: 'POST' }
  );
  if (remote) return { courses: remote.courses };

  const store = readLocalSlmsStore(storage);
  const courses = applyLocalToggleModule(store, courseId, moduleId);
  writeLocalSlmsStore(store, storage);
  return { courses };
}

export function applyLocalAnswerQuiz(
  store: SlmsStoreData,
  courseId: string,
  moduleId: string,
  selectedIndex: number
): SlmsCourse[] {
  const course = store.courses.find((c) => c.id === courseId);
  if (!course) throw new Error('Fan topilmadi.');
  const mod = course.modules.find((m) => m.id === moduleId);
  if (!mod || !mod.quiz) throw new Error('Modul testi topilmadi.');
  if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= mod.quiz.options.length) {
    throw new Error('To‘g‘ri javob variantini tanlang.');
  }
  mod.quiz.answeredIndex = selectedIndex;
  if (selectedIndex === mod.quiz.correctIndex) {
    mod.completed = true;
  }
  return store.courses;
}

export async function slmsAnswerQuiz(
  courseId: string,
  moduleId: string,
  selectedIndex: number,
  storage: StorageLike | null = getBrowserStorage()
): Promise<{ courses: SlmsCourse[] }> {
  const remote = await tryApiJson<{ courses: SlmsCourse[] }>(
    `./api/slms/courses/${courseId}/modules/${moduleId}/quiz`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ selectedIndex }),
    }
  );
  if (remote) return { courses: remote.courses };

  const store = readLocalSlmsStore(storage);
  const courses = applyLocalAnswerQuiz(store, courseId, moduleId, selectedIndex);
  writeLocalSlmsStore(store, storage);
  return { courses };
}

export function applyLocalSubmitAssignment(
  store: SlmsStoreData,
  assignmentId: string,
  payload: { submissionText: string; submissionUrl: string; fileName: string; lang: SlmsLang }
): AssignmentItem[] {
  const submissionText = payload.submissionText.trim().slice(0, 2000);
  const submissionUrl = payload.submissionUrl.trim().slice(0, 400);
  const fileName = payload.fileName.trim().slice(0, 120);

  const check = validateAssignmentSubmission(
    { submissionText, submissionUrl, fileName },
    payload.lang
  );
  if (!check.valid) {
    throw new Error(check.error || 'Invalid submission');
  }

  const assignment = store.assignments.find((a) => a.id === assignmentId);
  if (!assignment) throw new Error('Topshiriq topilmadi.');

  const now = new Date();
  const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  assignment.status = 'Topshirilgan';
  assignment.submissionText = submissionText || undefined;
  assignment.submissionUrl = submissionUrl || undefined;
  assignment.fileName = fileName || undefined;
  assignment.submittedAt = formattedDate;
  return store.assignments;
}

export async function slmsSubmitAssignment(
  assignmentId: string,
  payload: { submissionText: string; submissionUrl: string; fileName: string; lang: SlmsLang },
  storage: StorageLike | null = getBrowserStorage()
): Promise<{ assignments: AssignmentItem[] }> {
  const remote = await tryApiJson<{ assignments: AssignmentItem[] }>(
    `./api/slms/assignments/${assignmentId}/submit`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }
  );
  if (remote) return { assignments: remote.assignments };

  const store = readLocalSlmsStore(storage);
  const assignments = applyLocalSubmitAssignment(store, assignmentId, payload);
  writeLocalSlmsStore(store, storage);
  return { assignments };
}

export function applyLocalEventAction(
  store: SlmsStoreData,
  eventId: string,
  action: 'toggle-register' | 'checkin'
): SocialEventItem[] {
  const event = store.events.find((e) => e.id === eventId);
  if (!event) throw new Error('Tadbir topilmadi.');
  if (action === 'checkin') {
    event.registered = true;
    event.attended = !event.attended;
  } else {
    event.registered = !event.registered;
    if (!event.registered) {
      event.attended = false;
    }
  }
  return store.events;
}

export async function slmsEventAction(
  eventId: string,
  action: 'toggle-register' | 'checkin',
  storage: StorageLike | null = getBrowserStorage()
): Promise<{ events: SocialEventItem[] }> {
  const remote = await tryApiJson<{ events: SocialEventItem[] }>(
    `./api/slms/activity/events/${eventId}/action`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    }
  );
  if (remote) return { events: remote.events };

  const store = readLocalSlmsStore(storage);
  const events = applyLocalEventAction(store, eventId, action);
  writeLocalSlmsStore(store, storage);
  return { events };
}

export function applyLocalElectiveAction(
  store: SlmsStoreData,
  electiveId: string,
  action: 'toggle-enroll' | 'advance'
): ExtracurricularCourseItem[] {
  const elective = store.electives.find((c) => c.id === electiveId);
  if (!elective) throw new Error('Qo‘shimcha fan topilmadi.');
  if (action === 'advance') {
    elective.enrolled = true;
    if (elective.completedLessons < elective.totalLessons) {
      elective.completedLessons += 1;
    }
  } else {
    elective.enrolled = !elective.enrolled;
    if (elective.enrolled && elective.completedLessons === 0) {
      elective.completedLessons = 1;
    }
  }
  return store.electives;
}

export async function slmsElectiveAction(
  electiveId: string,
  action: 'toggle-enroll' | 'advance',
  storage: StorageLike | null = getBrowserStorage()
): Promise<{ electives: ExtracurricularCourseItem[] }> {
  const remote = await tryApiJson<{ electives: ExtracurricularCourseItem[] }>(
    `./api/slms/activity/electives/${electiveId}/action`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    }
  );
  if (remote) return { electives: remote.electives };

  const store = readLocalSlmsStore(storage);
  const electives = applyLocalElectiveAction(store, electiveId, action);
  writeLocalSlmsStore(store, storage);
  return { electives };
}

export function applyLocalToggleClub(
  store: SlmsStoreData,
  clubId: string
): StudentClubItem[] {
  const club = store.clubs.find((c) => c.id === clubId);
  if (!club) throw new Error('Klub topilmadi.');
  club.joined = !club.joined;
  club.memberCount = Math.max(1, club.memberCount + (club.joined ? 1 : -1));
  return store.clubs;
}

export async function slmsToggleClub(
  clubId: string,
  storage: StorageLike | null = getBrowserStorage()
): Promise<{ clubs: StudentClubItem[] }> {
  const remote = await tryApiJson<{ clubs: StudentClubItem[] }>(
    `./api/slms/activity/clubs/${clubId}/toggle`,
    { method: 'POST' }
  );
  if (remote) return { clubs: remote.clubs };

  const store = readLocalSlmsStore(storage);
  const clubs = applyLocalToggleClub(store, clubId);
  writeLocalSlmsStore(store, storage);
  return { clubs };
}
