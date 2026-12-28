import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { lmsRepository } from '../services/lmsRepository';
import type {
  Course,
  DemoUser,
  Enquiry,
  EnquiryStatus,
  InstituteSettings,
  Lecture,
  LiveClass,
  PersistedLMSState,
  Quiz,
  QuizAttempt,
  Student,
  StudyMaterial,
  SubjectRecord,
  TeacherProfile,
  ToastMessage,
  UserRole,
} from '../types/lms';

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
    studentId: 'stu-1',
  },
};

interface LMSContextValue {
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
  activeStudentId: string;
  activeStudent: Student | undefined;
  completedLectureIds: string[];
  quizAttempts: QuizAttempt[];
  currentUser: DemoUser | null;
  toasts: ToastMessage[];
  // Auth & Role Switcher
  loginAsRole: (role: UserRole, studentId?: string) => void;
  setActiveStudentId: (studentId: string) => void;
  logout: () => void;
  // Toasts
  notify: (title: string, description?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  // Student progress & profile
  toggleLectureComplete: (lectureId: string) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id'>) => void;
  updateTeacherProfile: (patch: Partial<TeacherProfile>) => void;
  // Enquiries
  addEnquiry: (enquiry: Omit<Enquiry, 'id' | 'status' | 'createdAt'>) => void;
  updateEnquiryStatus: (id: string, status: EnquiryStatus) => void;
  deleteEnquiry: (id: string) => void;
  // Students
  addStudent: (student: Omit<Student, 'id' | 'joinedDate'>) => Student;
  updateStudent: (id: string, patch: Partial<Student>) => void;
  toggleStudentActive: (id: string) => void;
  // Subjects
  addSubject: (subject: Omit<SubjectRecord, 'id'>) => void;
  updateSubject: (id: string, patch: Partial<SubjectRecord>) => void;
  deleteSubject: (id: string) => void;
  // Courses
  addCourse: (course: Omit<Course, 'id'>) => Course;
  updateCourse: (id: string, patch: Partial<Course>) => void;
  toggleCoursePublished: (id: string) => void;
  deleteCourse: (id: string) => void;
  // Lectures
  addLecture: (lecture: Omit<Lecture, 'id'>) => Lecture;
  updateLecture: (id: string, patch: Partial<Lecture>) => void;
  toggleLecturePublished: (id: string) => void;
  deleteLecture: (id: string) => void;
  // Live Classes
  addLiveClass: (liveClass: Omit<LiveClass, 'id'>) => void;
  updateLiveClass: (id: string, patch: Partial<LiveClass>) => void;
  updateLiveClassStatus: (id: string, status: LiveClass['status']) => void;
  deleteLiveClass: (id: string) => void;
  // Materials
  addMaterial: (material: Omit<StudyMaterial, 'id' | 'uploadedAt'>) => void;
  updateMaterial: (id: string, patch: Partial<StudyMaterial>) => void;
  toggleMaterialPublished: (id: string) => void;
  deleteMaterial: (id: string) => void;
  // Quizzes
  addQuiz: (quiz: Omit<Quiz, 'id'>) => void;
  updateQuiz: (id: string, patch: Partial<Quiz>) => void;
  deleteQuiz: (id: string) => void;
  // Settings & Reset
  updateSettings: (patch: Partial<InstituteSettings>) => void;
  resetDemoData: () => void;
}

const LMSContext = createContext<LMSContextValue | null>(null);

export const LMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedLMSState>(() => lmsRepository.load());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    lmsRepository.save(state);
  }, [state]);

  const activeStudent = useMemo(
    () => state.students.find((s) => s.id === state.activeStudentId) ?? state.students[0],
    [state.students, state.activeStudentId]
  );

  const completedLectureIds = useMemo(() => {
    if (!activeStudent) return state.completedLectureIds;
    return state.completedByStudent[activeStudent.id] ?? [];
  }, [activeStudent, state.completedByStudent, state.completedLectureIds]);

  const quizAttempts = useMemo(() => {
    if (!activeStudent) return state.quizAttempts;
    return state.quizAttempts.filter((a) => !a.studentId || a.studentId === activeStudent.id);
  }, [activeStudent, state.quizAttempts]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const loginAsRole = useCallback(
    (role: UserRole, studentId?: string) => {
      setState((prev) => {
        if (role === 'student') {
          const target =
            prev.students.find((s) => s.id === (studentId || prev.activeStudentId)) ??
            prev.students[0];
          const user: DemoUser = target
            ? {
                role: 'student',
                name: target.name,
                email: target.email,
                subtitle: `Class ${target.classLevel} · ${target.board} Board`,
                studentId: target.id,
              }
            : DEMO_ACCOUNTS.student;
          return {
            ...prev,
            activeStudentId: target?.id || prev.activeStudentId,
            currentUser: user,
          };
        }
        if (role === 'teacher') {
          return {
            ...prev,
            currentUser: {
              role: 'teacher',
              name: prev.teacherProfile.name,
              email: prev.teacherProfile.email,
              subtitle: prev.teacherProfile.specialization,
            },
          };
        }
        return { ...prev, currentUser: DEMO_ACCOUNTS.admin };
      });
      notify(
        `Signed in (${role.toUpperCase()} Demo)`,
        'All changes are stored locally in your browser.',
        'info'
      );
    },
    [notify]
  );

  const setActiveStudentId = useCallback(
    (studentId: string) => {
      setState((prev) => {
        const target = prev.students.find((s) => s.id === studentId);
        if (!target) return prev;
        return {
          ...prev,
          activeStudentId: studentId,
          currentUser:
            prev.currentUser?.role === 'student'
              ? {
                  role: 'student',
                  name: target.name,
                  email: target.email,
                  subtitle: `Class ${target.classLevel} · ${target.board} Board`,
                  studentId: target.id,
                }
              : prev.currentUser,
        };
      });
      notify('Switched demo student', 'Courses, lectures, and progress updated.', 'info');
    },
    [notify]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUser: null }));
    notify('Signed out', 'Returned to the public website.', 'info');
  }, [notify]);

  const toggleLectureComplete = useCallback((lectureId: string) => {
    setState((prev) => {
      const stuId = prev.activeStudentId;
      const currentList = prev.completedByStudent[stuId] ?? [];
      const exists = currentList.includes(lectureId);
      const nextList = exists
        ? currentList.filter((id) => id !== lectureId)
        : [...currentList, lectureId];
      return {
        ...prev,
        completedLectureIds: nextList,
        completedByStudent: {
          ...prev.completedByStudent,
          [stuId]: nextList,
        },
      };
    });
  }, []);

  const recordQuizAttempt = useCallback(
    (attempt: Omit<QuizAttempt, 'id'>) => {
      setState((prev) => {
        const entry: QuizAttempt = {
          ...attempt,
          studentId: attempt.studentId || prev.activeStudentId,
          id: `att-${Date.now()}`,
        };
        return { ...prev, quizAttempts: [entry, ...prev.quizAttempts] };
      });
      notify('Test submitted', `Scored ${attempt.score}/${attempt.total} (${attempt.percentage}%).`, 'success');
    },
    [notify]
  );

  const updateTeacherProfile = useCallback(
    (patch: Partial<TeacherProfile>) => {
      setState((prev) => {
        const updated = { ...prev.teacherProfile, ...patch };
        return {
          ...prev,
          teacherProfile: updated,
          currentUser:
            prev.currentUser?.role === 'teacher'
              ? {
                  ...prev.currentUser,
                  name: updated.name,
                  email: updated.email,
                  subtitle: updated.specialization,
                }
              : prev.currentUser,
        };
      });
      notify('Faculty profile updated', 'Saved in local browser storage.', 'success');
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
        'Enquiry saved (Interactive Demo)',
        `Admission request for ${enquiry.studentName} is now visible in Admin Enquiries.`,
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
    (student: Omit<Student, 'id' | 'joinedDate'>): Student => {
      const created: Student = {
        ...student,
        id: `stu-${Date.now()}`,
        joinedDate: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        students: [created, ...prev.students],
        completedByStudent: { ...prev.completedByStudent, [created.id]: [] },
      }));
      notify('Student added', `${student.name} enrolled in Class ${student.classLevel}.`, 'success');
      return created;
    },
    [notify]
  );

  const updateStudent = useCallback(
    (id: string, patch: Partial<Student>) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) => (s.id === id ? { ...s, ...patch } : s));
        const updatedStu = nextStudents.find((s) => s.id === id);
        const shouldSyncCurrentUser =
          updatedStu && prev.currentUser?.role === 'student' && prev.activeStudentId === id;
        return {
          ...prev,
          students: nextStudents,
          currentUser: shouldSyncCurrentUser
            ? {
                role: 'student',
                name: updatedStu.name,
                email: updatedStu.email,
                subtitle: `Class ${updatedStu.classLevel} · ${updatedStu.board} Board`,
                studentId: updatedStu.id,
              }
            : prev.currentUser,
        };
      });
      notify('Student profile updated', 'Changes persisted in browser storage.', 'success');
    },
    [notify]
  );

  const toggleStudentActive = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
      }));
      notify('Student status updated', undefined, 'info');
    },
    [notify]
  );

  const addSubject = useCallback(
    (subject: Omit<SubjectRecord, 'id'>) => {
      const created: SubjectRecord = { ...subject, id: `subj-${Date.now()}` };
      setState((prev) => ({ ...prev, subjects: [...prev.subjects, created] }));
      notify('Subject added', `${subject.name} is now available across courses.`, 'success');
    },
    [notify]
  );

  const updateSubject = useCallback(
    (id: string, patch: Partial<SubjectRecord>) => {
      setState((prev) => {
        const old = prev.subjects.find((s) => s.id === id);
        const nextName = patch.name?.trim();
        return {
          ...prev,
          subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...patch } : s)),
          courses:
            old && nextName && nextName !== old.name
              ? prev.courses.map((c) => (c.subject === old.name ? { ...c, subject: nextName } : c))
              : prev.courses,
        };
      });
      notify('Subject updated', 'Changes saved to browser storage.', 'success');
    },
    [notify]
  );

  const deleteSubject = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== id),
      }));
      notify('Subject removed', 'Existing courses retain their historical label.', 'info');
    },
    [notify]
  );

  const addCourse = useCallback(
    (course: Omit<Course, 'id'>): Course => {
      const created: Course = { ...course, id: `c-${Date.now()}` };
      setState((prev) => ({ ...prev, courses: [created, ...prev.courses] }));
      notify('Course created', `${course.title} added to catalog.`, 'success');
      return created;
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
      setState((prev) => ({
        ...prev,
        courses: prev.courses.filter((c) => c.id !== id),
        lectures: prev.lectures.filter((l) => l.courseId !== id),
        students: prev.students.map((s) => ({
          ...s,
          enrolledCourseIds: s.enrolledCourseIds.filter((cid) => cid !== id),
        })),
      }));
      notify('Course deleted', 'Removed course and updated student enrollments.', 'info');
    },
    [notify]
  );

  const addLecture = useCallback(
    (lecture: Omit<Lecture, 'id'>): Lecture => {
      const created: Lecture = { ...lecture, id: `lec-${Date.now()}` };
      setState((prev) => ({ ...prev, lectures: [created, ...prev.lectures] }));
      notify('Lecture saved', lecture.title, 'success');
      return created;
    },
    [notify]
  );

  const updateLecture = useCallback(
    (id: string, patch: Partial<Lecture>) => {
      setState((prev) => ({
        ...prev,
        lectures: prev.lectures.map((l) => (l.id === id ? { ...l, ...patch } : l)),
      }));
      notify('Lecture updated', 'Changes saved to browser storage.', 'success');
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
      setState((prev) => {
        const nextMap: Record<string, string[]> = {};
        Object.entries(prev.completedByStudent).forEach(([sid, ids]) => {
          nextMap[sid] = ids.filter((lid) => lid !== id);
        });
        return {
          ...prev,
          lectures: prev.lectures.filter((l) => l.id !== id),
          completedLectureIds: prev.completedLectureIds.filter((lid) => lid !== id),
          completedByStudent: nextMap,
        };
      });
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

  const updateLiveClass = useCallback(
    (id: string, patch: Partial<LiveClass>) => {
      setState((prev) => ({
        ...prev,
        liveClasses: prev.liveClasses.map((lc) => (lc.id === id ? { ...lc, ...patch } : lc)),
      }));
      notify('Live class updated', undefined, 'success');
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
      notify('Study material added (Simulated)', material.title, 'success');
    },
    [notify]
  );

  const updateMaterial = useCallback(
    (id: string, patch: Partial<StudyMaterial>) => {
      setState((prev) => ({
        ...prev,
        materials: prev.materials.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
      notify('Study material updated', undefined, 'success');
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

  const updateQuiz = useCallback(
    (id: string, patch: Partial<Quiz>) => {
      setState((prev) => ({
        ...prev,
        quizzes: prev.quizzes.map((q) => (q.id === id ? { ...q, ...patch } : q)),
      }));
      notify('Online test updated', undefined, 'success');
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
    const fresh = lmsRepository.reset();
    setState(fresh);
    notify('Demo data reset', 'Original sample courses, students, and progress restored.', 'info');
  }, [notify]);

  return (
    <LMSContext.Provider
      value={{
        subjects: state.subjects,
        courses: state.courses,
        lectures: state.lectures,
        liveClasses: state.liveClasses,
        materials: state.materials,
        quizzes: state.quizzes,
        students: state.students,
        enquiries: state.enquiries,
        settings: state.settings,
        teacherProfile: state.teacherProfile,
        activeStudentId: state.activeStudentId,
        activeStudent,
        completedLectureIds,
        quizAttempts,
        currentUser: state.currentUser,
        toasts,
        loginAsRole,
        setActiveStudentId,
        logout,
        notify,
        dismissToast,
        toggleLectureComplete,
        recordQuizAttempt,
        updateTeacherProfile,
        addEnquiry,
        updateEnquiryStatus,
        deleteEnquiry,
        addStudent,
        updateStudent,
        toggleStudentActive,
        addSubject,
        updateSubject,
        deleteSubject,
        addCourse,
        updateCourse,
        toggleCoursePublished,
        deleteCourse,
        addLecture,
        updateLecture,
        toggleLecturePublished,
        deleteLecture,
        addLiveClass,
        updateLiveClass,
        updateLiveClassStatus,
        deleteLiveClass,
        addMaterial,
        updateMaterial,
        toggleMaterialPublished,
        deleteMaterial,
        addQuiz,
        updateQuiz,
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
