export type SlmsNavSection =
  | 'dashboard'
  | 'courses'
  | 'schedule'
  | 'assignments'
  | 'grades'
  | 'attendance'
  | 'activity'
  | 'curriculum';

export type AssignmentStatus = 'Kutilmoqda' | 'Topshirilgan' | 'Baholangan' | 'Muddati o‘tgan';
export type AttendanceStatus = 'Qatnashdi' | 'Sababli' | 'Sababsiz';
export type LessonSessionType = 'Ma’ruza' | 'Amaliy' | 'Laboratoriya';
export type DayOfWeekUz =
  | 'Dushanba'
  | 'Seshanba'
  | 'Chorshanba'
  | 'Payshanba'
  | 'Juma'
  | 'Shanba';

export type SocialEventCategory = 'Xakaton' | 'Konferensiya' | 'Volontyorlik' | 'Sport' | 'Seminar';
export type ExtracurricularFormat = 'Online' | 'Campus' | 'Hybrid';
export type ClubCategory = 'Texnologiya' | 'Ilm-fan' | 'Madaniyat' | 'Sport' | 'Debat';
export type SocialActivityTierKey = 'starter' | 'moderate' | 'active' | 'exemplary';

export interface StudentProfile {
  id: string;
  studentCode: string;
  hemisId: string;
  fullName: string;
  faculty: string;
  program: string;
  group: string;
  courseYear: string;
  studyForm: string;
  semesterLabel: string;
  email: string;
  photoUrl: string;
}

export interface ModuleQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  answeredIndex?: number;
}

export interface SlmsModule {
  id: string;
  week: number;
  title: string;
  type: LessonSessionType;
  durationMinutes: number;
  summary: string;
  keyConcepts: string[];
  resourceName: string;
  completed: boolean;
  quiz?: ModuleQuiz;
}

export interface SlmsCourse {
  id: string;
  code: string;
  title: string;
  credits: number;
  semester: 1 | 2;
  instructorName: string;
  instructorRole: string;
  instructorPhotoUrl: string;
  scheduleSummary: string;
  room: string;
  modules: SlmsModule[];
}

export interface ScheduleSlot {
  id: string;
  dayOfWeek: DayOfWeekUz;
  pairNumber: number;
  startTime: string;
  endTime: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  room: string;
  lessonType: LessonSessionType;
  instructorName: string;
}

export interface AssignmentItem {
  id: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  description: string;
  dueDate: string;
  maxScore: number;
  status: AssignmentStatus;
  earnedScore?: number;
  submissionText?: string;
  submissionUrl?: string;
  fileName?: string;
  submittedAt?: string;
  feedback?: string;
}

export interface GradeRecord {
  id: string;
  semester: 1 | 2;
  courseCode: string;
  courseTitle: string;
  credits: number;
  currentScore: number; // Joriy nazorat (max 30)
  midtermScore: number; // Oraliq nazorat (max 30)
  finalScore: number;   // Yakuniy nazorat (max 40)
  instructorName: string;
}

export interface AttendanceRecord {
  id: string;
  courseCode: string;
  courseTitle: string;
  date: string;
  topic: string;
  lessonType: LessonSessionType;
  hours: number;
  status: AttendanceStatus;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  source: string;
  date: string;
  summary: string;
}

export interface SocialEventItem {
  id: string;
  title: string;
  category: SocialEventCategory;
  date: string;
  location: string;
  organizer: string;
  description: string;
  hours: number;
  points: number;
  registered: boolean;
  attended: boolean;
}

export interface ExtracurricularCourseItem {
  id: string;
  code: string;
  title: string;
  track: string;
  instructor: string;
  format: ExtracurricularFormat;
  weeklyHours: number;
  maxPoints: number;
  completedLessons: number;
  totalLessons: number;
  description: string;
  enrolled: boolean;
}

export interface StudentClubItem {
  id: string;
  name: string;
  category: ClubCategory;
  meetingSchedule: string;
  room: string;
  leadName: string;
  description: string;
  memberCount: number;
  points: number;
  joined: boolean;
}

export interface SlmsStoreData {
  student: StudentProfile;
  courses: SlmsCourse[];
  schedule: ScheduleSlot[];
  assignments: AssignmentItem[];
  grades: GradeRecord[];
  attendance: AttendanceRecord[];
  announcements: AnnouncementItem[];
  events: SocialEventItem[];
  electives: ExtracurricularCourseItem[];
  clubs: StudentClubItem[];
}
