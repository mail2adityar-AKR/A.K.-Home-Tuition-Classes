export type BoardType = 'CBSE' | 'ICSE' | 'Bihar Board';

export type SubjectName = string;

export interface SubjectRecord {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
}

export type PublicPage = 'home' | 'about' | 'courses' | 'contact' | 'login';

export type UserRole = 'student' | 'admin' | 'teacher';

export interface ChapterItem {
  id: string;
  title: string;
  lessonsCount: number;
}

export interface Course {
  id: string;
  title: string;
  classLevel: number; // 1 to 10
  board: BoardType;
  subject: SubjectName;
  lessonsCount: number;
  teacher: string;
  description: string;
  thumbnail: string;
  published: boolean;
  featured?: boolean;
  /** Legacy field kept optional for migration; actual access uses Student.enrolledCourseIds */
  enrolledByDemoStudent?: boolean;
  chapters: ChapterItem[];
}

export interface Lecture {
  id: string;
  courseId: string;
  chapterId: string;
  chapterTitle: string;
  title: string;
  duration: string;
  videoUrl: string;
  thumbnail: string;
  teacher: string;
  description: string;
  keyPoints: string[];
  published: boolean;
  /** Optional default lock flag; StudentPortal derives lock status dynamically from enrollment */
  locked?: boolean;
}

export interface LiveClass {
  id: string;
  title: string;
  subject: SubjectName;
  classLevel: number;
  board: BoardType;
  teacher: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g., 05:00 PM – 06:00 PM
  meetUrl: string;
  status: 'Scheduled' | 'Live Now' | 'Completed';
}

export interface StudyMaterial {
  id: string;
  title: string;
  subject: SubjectName;
  classLevel: number;
  board: BoardType;
  chapter: string;
  fileName: string;
  fileSize: string;
  pages: number;
  published: boolean;
  uploadedAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  subject: SubjectName;
  classLevel: number;
  durationMinutes: number;
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id: string;
  studentId?: string;
  quizId: string;
  quizTitle: string;
  score: number;
  total: number;
  percentage: number;
  submittedAt: string;
  answers: Record<string, number>;
}

export interface Student {
  id: string;
  name: string;
  parentName: string;
  phone: string;
  email: string;
  classLevel: number;
  board: BoardType;
  enrolledCourseIds: string[];
  active: boolean;
  joinedDate: string;
  mode: 'Online' | 'Home Tuition' | 'Hybrid';
}

export interface TeacherProfile {
  name: string;
  email: string;
  phone: string;
  specialization: string;
  bio: string;
}

export type EnquiryStatus = 'New' | 'Contacted' | 'Demo Scheduled' | 'Enrolled';

export interface Enquiry {
  id: string;
  studentName: string;
  parentName: string;
  phone: string;
  classLevel: number;
  board: BoardType;
  preferredMode: 'Online Classes' | 'Home Tuition (Patna)' | 'Both';
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

export interface InstituteSettings {
  name: string;
  tagline: string;
  phonePrimary: string;
  phoneAlternate: string;
  email: string;
  location: string;
  academicSession: string;
  defaultMeetBase: string;
}

export interface DemoUser {
  role: UserRole;
  name: string;
  email: string;
  subtitle: string;
  studentId?: string;
}

export interface PersistedLMSState {
  version: number;
  subjects: SubjectRecord[];
  courses: Course[];
  lectures: Lecture[];
  liveClasses: LiveClass[];
  materials: StudyMaterial[];
  quizzes: Quiz[];
  students: Student[];
  enquiries: Enquiry[];
  settings: InstituteSettings;
  teacherProfile: TeacherProfile;
  completedLectureIds: string[];
  completedByStudent: Record<string, string[]>;
  quizAttempts: QuizAttempt[];
  activeStudentId: string;
  currentUser: DemoUser | null;
}
