import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  SEED_COURSES,
  SEED_ENQUIRIES,
  SEED_LECTURES,
  SEED_LIVE_CLASSES,
  SEED_MATERIALS,
  SEED_QUIZZES,
  SEED_SETTINGS,
  SEED_STUDENTS,
} from '../data/seedData';
import type {
  Course,
  DemoUser,
  Enquiry,
  EnquiryStatus,
  InstituteSettings,
  Lecture,
  LiveClass,
  Quiz,
  QuizAttempt,
  Student,
  StudyMaterial,
  ToastMessage,
  UserRole,
} from '../types/lms';

const STORAGE_KEY = 'ak_home_tuition_lms_demo_v1';

interface PersistedState {
  courses: Course[];
  lectures: Lecture[];
  liveClasses: LiveClass[];
  materials: StudyMaterial[];
  quizzes: Quiz[];
  students: Student[];
  enquiries: Enquiry[];
  settings: InstituteSettings;
  completedLectureIds: string[];
  quizAttempts: QuizAttempt[];
  currentUser: DemoUser | null;
}

const DEFAULT_STATE: PersistedState = {
  courses: SEED_COURSES,
  lectures: SEED_LECTURES,
  liveClasses: SEED_LIVE_CLASSES,
  materials: SEED_MATERIALS,
  quizzes: SEED_QUIZZES,
  students: SEED_STUDENTS,
  enquiries: SEED_ENQUIRIES,
  settings: SEED_SETTINGS,
  completedLectureIds: ['lec-1', 'lec-4'],
  quizAttempts: [
    {
      id: 'att-seed-1',
      quizId: 'quiz-eng-10',
      quizTitle: 'Class 10 English Grammar Rapid Test',
      score: 3,
      total: 3,
      percentage: 100,
      submittedAt: '2026-12-24 18:10',
      answers: { eq1: 1, eq2: 0, eq3: 1 },
    },
  ],
  currentUser: null,
};

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export const DEMO_ACCOUNTS: Record<UserRole, DemoUser> = {
  admin: {
    role: 'admin',
    name: 'A.K. Sir (Admin Demo)',
    email: 'ak7082696@gmail.com',
    subtitle: 'Director & Lead Educator',
  },
  teacher: {
    role: 'teacher',
    name: 'Priya Ma’am (Teacher Demo)',
    email: 'teacher.demo@akhtc.example',
    subtitle: 'Science & Foundation Faculty',
  },
  student: {
    role: 'student',
    name: 'Aarav Kumar (Student Demo)',
    email: 'aarav.demo@example.com',
    subtitle: 'Class 10 · CBSE Board',
  },
};

interface LMSContextValue {
  courses: Course[];
  lectures: Lecture[];
  liveClasses: LiveClass[];
  materials: StudyMaterial[];
  quizzes: Quiz[];
  students: Student[];
  enquiries: Enquiry[];
  settings: InstituteSettings;
  completedLectureIds: string[];
  quizAttempts: QuizAttempt[];
  currentUser: DemoUser | null;
  toasts: ToastMessage[];
  // Auth
  loginAsRole: (role: UserRole) => void;
  logout: () => void;
  // Toasts
  notify: (title: string, description?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  // Student progress
  toggleLectureComplete: (lectureId: string) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id'>) => void;
  // Enquiries
  addEnquiry: (enquiry: Omit<Enquiry, 'id' | 'status' | 'createdAt'>) => void;
  updateEnquiryStatus: (id: string, status: EnquiryStatus) => void;
  deleteEnquiry: (id: string) => void;
  // Students
  addStudent: (student: Omit<Student, 'id' | 'joinedDate'>) => void;
  updateStudent: (id: string, patch: Partial<Student>) => void;
  toggleStudentActive: (id: string) => void;
  // Courses
  addCourse: (course: Omit<Course, 'id'>) => void;
  updateCourse: (id: string, patch: Partial<Course>) => void;
  toggleCoursePublished: (id: string) => void;
  deleteCourse: (id: string) => void;
  // Lectures
  addLecture: (lecture: Omit<Lecture, 'id'>) => void;
  toggleLecturePublished: (id: string) => void;
  deleteLecture: (id: string) => void;
  // Live Classes
  addLiveClass: (liveClass: Omit<LiveClass, 'id'>) => void;
  updateLiveClassStatus: (id: string, status: LiveClass['status']) => void;
  deleteLiveClass: (id: string) => void;
  // Materials
  addMaterial: (material: Omit<StudyMaterial, 'id' | 'uploadedAt'>) => void;
  toggleMaterialPublished: (id: string) => void;
  deleteMaterial: (id: string) => void;
  // Quizzes
  addQuiz: (quiz: Omit<Quiz, 'id'>) => void;
  deleteQuiz: (id: string) => void;
  // Settings & Reset
  updateSettings: (patch: Partial<InstituteSettings>) => void;
  resetDemoData: () => void;
}

const LMSContext = createContext<LMSContextValue | null>(null);

export const LMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted preview sessions
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const loginAsRole = useCallback(
    (role: UserRole) => {
      const user = DEMO_ACCOUNTS[role];
      setState((prev) => ({ ...prev, currentUser: user }));
      notify(`Signed in as ${user.name}`, 'Interactive demo workspace ready (local browser storage).', 'info');
    },
    [notify]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUser: null }));
    notify('Signed out', 'Returned to the public website.', 'info');
  }, [notify]);

  const toggleLectureComplete = useCallback(
    (lectureId: string) => {
      setState((prev) => {
        const exists = prev.completedLectureIds.includes(lectureId);
        const completedLectureIds = exists
          ? prev.completedLectureIds.filter((id) => id !== lectureId)
          : [...prev.completedLectureIds, lectureId];
        return { ...prev, completedLectureIds };
      });
    },
    []
  );

  const recordQuizAttempt = useCallback(
    (attempt: Omit<QuizAttempt, 'id'>) => {
      const entry: QuizAttempt = { ...attempt, id: `att-${Date.now()}` };
      setState((prev) => ({ ...prev, quizAttempts: [entry, ...prev.quizAttempts] }));
      notify('Test submitted', `You scored ${attempt.score}/${attempt.total} (${attempt.percentage}%).`, 'success');
    },
    [notify]
  );

  const addEnquiry = useCallback(
    (enquiry: Omit<Enquiry, 'id' | 'status' | 'createdAt'>) => {
      const newEntry: Enquiry = {
        ...enquiry,
        id: `enq-${Date.now()}`,
        status: 'New',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({ ...prev, enquiries: [newEntry, ...prev.enquiries] }));
      notify(
        'Enquiry saved (Demo)',
        `Admission request for ${enquiry.studentName} added to Admin Enquiries.`,
        'success'
      );
    },
    [notify]
  );

  const updateEnquiryStatus = useCallback(
    (id: string, status: EnquiryStatus) => {
      setState((prev) => ({
        ...prev,
        enquiries: prev.enquiries.map((e) => (e.id === id ? { ...e, status } : e)),
      }));
      notify('Enquiry status updated', `Marked as ${status}.`, 'info');
    },
    [notify]
  );

  const deleteEnquiry = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, enquiries: prev.enquiries.filter((e) => e.id !== id) }));
      notify('Enquiry removed', undefined, 'info');
    },
    [notify]
  );

  const addStudent = useCallback(
    (student: Omit<Student, 'id' | 'joinedDate'>) => {
      const created: Student = {
        ...student,
        id: `stu-${Date.now()}`,
        joinedDate: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({ ...prev, students: [created, ...prev.students] }));
      notify('Student added', `${student.name} enrolled in Class ${student.classLevel}.`, 'success');
    },
    [notify]
  );

  const updateStudent = useCallback(
    (id: string, patch: Partial<Student>) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      }));
      notify('Student updated', 'Changes saved to browser storage.', 'success');
    },
    [notify]
  );

  const toggleStudentActive = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
      }));
      notify('Account status changed', undefined, 'info');
    },
    [notify]
  );

  const addCourse = useCallback(
    (course: Omit<Course, 'id'>) => {
      const created: Course = { ...course, id: `c-${Date.now()}` };
      setState((prev) => ({ ...prev, courses: [created, ...prev.courses] }));
      notify('Course created', `${course.title} added to catalog.`, 'success');
    },
    [notify]
  );

  const updateCourse = useCallback(
    (id: string, patch: Partial<Course>) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
      notify('Course updated', 'Course details saved.', 'success');
    },
    [notify]
  );

  const toggleCoursePublished = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => (c.id === id ? { ...c, published: !c.published } : c)),
      }));
      notify('Course visibility updated', undefined, 'info');
    },
    [notify]
  );

  const deleteCourse = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, courses: prev.courses.filter((c) => c.id !== id) }));
      notify('Course deleted', undefined, 'info');
    },
    [notify]
  );

  const addLecture = useCallback(
    (lecture: Omit<Lecture, 'id'>) => {
      const created: Lecture = { ...lecture, id: `lec-${Date.now()}` };
      setState((prev) => ({ ...prev, lectures: [created, ...prev.lectures] }));
      notify('Video lecture published', lecture.title, 'success');
    },
    [notify]
  );

  const toggleLecturePublished = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        lectures: prev.lectures.map((l) => (l.id === id ? { ...l, published: !l.published } : l)),
      }));
      notify('Lecture status updated', undefined, 'info');
    },
    [notify]
  );

  const deleteLecture = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, lectures: prev.lectures.filter((l) => l.id !== id) }));
      notify('Lecture removed', undefined, 'info');
    },
    [notify]
  );

  const addLiveClass = useCallback(
    (liveClass: Omit<LiveClass, 'id'>) => {
      const created: LiveClass = { ...liveClass, id: `lc-${Date.now()}` };
      setState((prev) => ({ ...prev, liveClasses: [created, ...prev.liveClasses] }));
      notify('Live class scheduled', `${liveClass.title} on ${liveClass.date}.`, 'success');
    },
    [notify]
  );

  const updateLiveClassStatus = useCallback(
    (id: string, status: LiveClass['status']) => {
      setState((prev) => ({
        ...prev,
        liveClasses: prev.liveClasses.map((lc) => (lc.id === id ? { ...lc, status } : lc)),
      }));
      notify('Class status updated', `Marked as ${status}.`, 'info');
    },
    [notify]
  );

  const deleteLiveClass = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, liveClasses: prev.liveClasses.filter((lc) => lc.id !== id) }));
      notify('Live class removed', undefined, 'info');
    },
    [notify]
  );

  const addMaterial = useCallback(
    (material: Omit<StudyMaterial, 'id' | 'uploadedAt'>) => {
      const created: StudyMaterial = {
        ...material,
        id: `mat-${Date.now()}`,
        uploadedAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({ ...prev, materials: [created, ...prev.materials] }));
      notify('Study material uploaded (Simulated)', material.title, 'success');
    },
    [notify]
  );

  const toggleMaterialPublished = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        materials: prev.materials.map((m) => (m.id === id ? { ...m, published: !m.published } : m)),
      }));
      notify('Material visibility updated', undefined, 'info');
    },
    [notify]
  );

  const deleteMaterial = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, materials: prev.materials.filter((m) => m.id !== id) }));
      notify('Study material deleted', undefined, 'info');
    },
    [notify]
  );

  const addQuiz = useCallback(
    (quiz: Omit<Quiz, 'id'>) => {
      const created: Quiz = { ...quiz, id: `quiz-${Date.now()}` };
      setState((prev) => ({ ...prev, quizzes: [created, ...prev.quizzes] }));
      notify('Online test created', quiz.title, 'success');
    },
    [notify]
  );

  const deleteQuiz = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, quizzes: prev.quizzes.filter((q) => q.id !== id) }));
      notify('Online test removed', undefined, 'info');
    },
    [notify]
  );

  const updateSettings = useCallback(
    (patch: Partial<InstituteSettings>) => {
      setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
      notify('Settings saved', 'Institute details updated locally.', 'success');
    },
    [notify]
  );

  const resetDemoData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    notify('Demo data reset', 'All sample courses, students, and enquiries restored.', 'info');
  }, [notify]);

  return (
    <LMSContext.Provider
      value={{
        ...state,
        toasts,
        loginAsRole,
        logout,
        notify,
        dismissToast,
        toggleLectureComplete,
        recordQuizAttempt,
        addEnquiry,
        updateEnquiryStatus,
        deleteEnquiry,
        addStudent,
        updateStudent,
        toggleStudentActive,
        addCourse,
        updateCourse,
        toggleCoursePublished,
        deleteCourse,
        addLecture,
        toggleLecturePublished,
        deleteLecture,
        addLiveClass,
        updateLiveClassStatus,
        deleteLiveClass,
        addMaterial,
        toggleMaterialPublished,
        deleteMaterial,
        addQuiz,
        deleteQuiz,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </LMSContext.Provider>
  );
};

export function useLMS(): LMSContextValue {
  const ctx = useContext(LMSContext);
  if (!ctx) throw new Error('useLMS must be used inside LMSProvider');
  return ctx;
}
