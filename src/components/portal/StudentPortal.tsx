import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileText,
  Home,
  Lock,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  Save,
  Search,
  User,
  Video,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLMS } from '../../context/LMSContext';
import { CONTACT_INFO } from '../../data/assets';
import { isValidPhone } from '../../services/lmsRepository';
import type { BoardType, Course, Quiz, Student } from '../../types/lms';
import {
  BrandImage,
  downloadSampleStudyMaterial,
  EmptyState,
  Modal,
  StatCard,
  StatusLabel,
} from '../common/UI';
import { DemoVideoPlayer } from './DemoVideoPlayer';
import { QuizRunner } from './QuizRunner';

type StudentTab =
  | 'overview'
  | 'courses'
  | 'live'
  | 'lectures'
  | 'materials'
  | 'tests'
  | 'progress'
  | 'profile';

const NAV_ITEMS: { id: StudentTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Dashboard', icon: <Home className="w-4 h-4 shrink-0" /> },
  { id: 'courses', label: 'My Courses', icon: <BookOpen className="w-4 h-4 shrink-0" /> },
  { id: 'live', label: 'Live Classes', icon: <Calendar className="w-4 h-4 shrink-0" /> },
  { id: 'lectures', label: 'Recorded Lectures', icon: <PlayCircle className="w-4 h-4 shrink-0" /> },
  { id: 'materials', label: 'Study Materials', icon: <FileText className="w-4 h-4 shrink-0" /> },
  { id: 'tests', label: 'Online Tests', icon: <ClipboardCheck className="w-4 h-4 shrink-0" /> },
  { id: 'progress', label: 'Course Progress', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
  { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4 shrink-0" /> },
];

export const StudentPortal: React.FC = () => {
  const {
    students,
    activeStudent,
    activeStudentId,
    setActiveStudentId,
    updateStudent,
    subjects,
    logout,
    courses,
    lectures,
    liveClasses,
    materials,
    quizzes,
    completedLectureIds,
    toggleLectureComplete,
    quizAttempts,
    notify,
  } = useLMS();

  const [tab, setTab] = useState<StudentTab>('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Course details modal
  const [courseDetail, setCourseDetail] = useState<Course | null>(null);

  // Live class filter
  const [liveScope, setLiveScope] = useState<'my-class' | 'all'>('my-class');

  // Recorded lecture state
  const publishedLectures = useMemo(() => lectures.filter((l) => l.published), [lectures]);
  const [activeLectureId, setActiveLectureId] = useState<string>(publishedLectures[0]?.id || '');
  const [lectureSearch, setLectureSearch] = useState('');

  // Study material filter
  const [materialSubject, setMaterialSubject] = useState<string>('All');

  // Active quiz
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);

  // Unlock modal
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);

  // Profile editor state
  const [profileDraft, setProfileDraft] = useState(() => ({
    name: activeStudent?.name || '',
    parentName: activeStudent?.parentName || '',
    phone: activeStudent?.phone || '',
    email: activeStudent?.email || '',
    classLevel: activeStudent?.classLevel || 10,
    board: (activeStudent?.board || 'CBSE') as BoardType,
    mode: (activeStudent?.mode || 'Online') as Student['mode'],
  }));
  const [profileError, setProfileError] = useState('');

  const syncProfileDraft = (stu?: Student) => {
    if (!stu) return;
    setProfileDraft({
      name: stu.name,
      parentName: stu.parentName,
      phone: stu.phone,
      email: stu.email,
      classLevel: stu.classLevel,
      board: stu.board,
      mode: stu.mode,
    });
    setProfileError('');
  };

  // Dynamic enrollment derived from Admin-managed Student.enrolledCourseIds
  const enrolledCourseIds = useMemo(
    () => new Set(activeStudent?.enrolledCourseIds ?? []),
    [activeStudent]
  );

  const enrolledCourses = useMemo(
    () => courses.filter((c) => c.published && enrolledCourseIds.has(c.id)),
    [courses, enrolledCourseIds]
  );

  const isLectureLocked = (courseId: string): boolean => !enrolledCourseIds.has(courseId);

  const unlockedLectures = useMemo(
    () => publishedLectures.filter((l) => enrolledCourseIds.has(l.courseId)),
    [publishedLectures, enrolledCourseIds]
  );

  const completedCount = unlockedLectures.filter((l) => completedLectureIds.includes(l.id)).length;
  const overallProgress =
    unlockedLectures.length > 0 ? Math.round((completedCount / unlockedLectures.length) * 100) : 0;

  // Sort lectures so enrolled course lectures appear first
  const orderedLectures = useMemo(() => {
    const unlocked = publishedLectures.filter((l) => enrolledCourseIds.has(l.courseId));
    const locked = publishedLectures.filter((l) => !enrolledCourseIds.has(l.courseId));
    return [...unlocked, ...locked];
  }, [publishedLectures, enrolledCourseIds]);

  const filteredLectures = useMemo(() => {
    if (!lectureSearch.trim()) return orderedLectures;
    const q = lectureSearch.toLowerCase();
    return orderedLectures.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.chapterTitle.toLowerCase().includes(q) ||
        l.teacher.toLowerCase().includes(q)
    );
  }, [orderedLectures, lectureSearch]);

  const activeLectureIdx = orderedLectures.findIndex((l) => l.id === activeLectureId);
  const activeLecture = activeLectureIdx >= 0 ? orderedLectures[activeLectureIdx] : orderedLectures[0];

  const visibleLiveClasses = useMemo(() => {
    if (liveScope === 'all' || !activeStudent) return liveClasses;
    return liveClasses.filter(
      (lc) => lc.classLevel === activeStudent.classLevel
    );
  }, [liveClasses, liveScope, activeStudent]);

  const subjectFilterNames = useMemo(
    () => ['All', ...subjects.map((s) => s.name)],
    [subjects]
  );

  const subjectMaterials = useMemo(
    () =>
      materials
        .filter((m) => m.published)
        .filter((m) => (materialSubject === 'All' ? true : m.subject === materialSubject)),
    [materials, materialSubject]
  );

  const progressChartData = useMemo(() => {
    return enrolledCourses.map((c) => {
      const courseLecs = publishedLectures.filter((l) => l.courseId === c.id);
      const done = courseLecs.filter((l) => completedLectureIds.includes(l.id)).length;
      const pct = courseLecs.length > 0 ? Math.round((done / courseLecs.length) * 100) : 0;
      return {
        subject: c.subject.length > 10 ? `${c.subject.slice(0, 9)}…` : c.subject,
        fullTitle: c.title,
        completion: pct,
      };
    });
  }, [enrolledCourses, publishedLectures, completedLectureIds]);

  const goTab = (next: StudentTab) => {
    if (next === 'profile') syncProfileDraft(activeStudent);
    setTab(next);
    setActiveQuiz(null);
    setMobileOpen(false);
  };

  const avgQuizScore =
    quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((acc, a) => acc + a.percentage, 0) / quizAttempts.length)
      : 0;

  const handleJoinClass = (meetUrl: string, title: string) => {
    notify(
      'External Meeting Link (Demo)',
      `Sample Google Meet room for "${title}": ${meetUrl}`,
      'info'
    );
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent) return;
    if (!profileDraft.name.trim()) {
      setProfileError('Student name is required.');
      return;
    }
    if (profileDraft.phone.trim() && !isValidPhone(profileDraft.phone)) {
      setProfileError('Enter a valid 10-digit Indian phone number.');
      return;
    }
    setProfileError('');
    updateStudent(activeStudent.id, {
      name: profileDraft.name.trim(),
      parentName: profileDraft.parentName.trim(),
      phone: profileDraft.phone.trim(),
      email: profileDraft.email.trim(),
      classLevel: profileDraft.classLevel,
      board: profileDraft.board,
      mode: profileDraft.mode,
    });
  };

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between gap-2">
        {(!collapsed || isMobile) && (
          <div className="min-w-0">
            <p className="font-display text-sm font-extrabold text-royal-700 truncate">
              {CONTACT_INFO.shortName}
            </p>
            <p className="text-[11px] text-slate-500 truncate">Student LMS · Interactive Demo</p>
          </div>
        )}
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg mx-auto cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goTab(item.id)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-royal-50 text-royal-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}
            >
              {item.icon}
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200">
        <button
          type="button"
          onClick={logout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer ${
            collapsed && !isMobile ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">{renderSidebarContent(true)}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] text-amber-warm-700 font-semibold truncate">
                Interactive Demo · Browser Storage Only
              </p>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {NAV_ITEMS.find((i) => i.id === tab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <select
              aria-label="Switch demo student account"
              value={activeStudentId}
              onChange={(e) => {
                const nextId = e.target.value;
                setActiveStudentId(nextId);
                syncProfileDraft(students.find((s) => s.id === nextId));
              }}
              className="hidden md:block max-w-[200px] px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-700 truncate"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (Class {s.classLevel})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={logout}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap cursor-pointer"
            >
              Exit Demo
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* Mobile Student Switcher */}
          <div className="md:hidden mb-4 bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 shrink-0">Demo Student:</span>
            <select
              aria-label="Switch demo student account"
              value={activeStudentId}
              onChange={(e) => {
                const nextId = e.target.value;
                setActiveStudentId(nextId);
                syncProfileDraft(students.find((s) => s.id === nextId));
              }}
              className="flex-1 min-w-0 px-2 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (Class {s.classLevel})
                </option>
              ))}
            </select>
          </div>

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6 animate-fade">
              <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    Welcome back, {activeStudent?.name.split(' ')[0] || 'Student'}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Class {activeStudent?.classLevel} · {activeStudent?.board} Board ·{' '}
                    {activeStudent?.mode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goTab('lectures')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4" />
                  Continue Learning
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  label="Assigned Courses"
                  value={enrolledCourses.length}
                  helper={`Class ${activeStudent?.classLevel} · ${activeStudent?.board}`}
                  icon={<BookOpen className="w-5 h-5" />}
                  accent="royal"
                />
                <StatCard
                  label="Course Progress"
                  value={`${overallProgress}%`}
                  helper={`${completedCount} of ${unlockedLectures.length} lectures completed`}
                  icon={<BarChart3 className="w-5 h-5" />}
                  accent="emerald"
                />
                <StatCard
                  label="Upcoming Classes"
                  value={liveClasses.filter((l) => l.status !== 'Completed').length}
                  helper="External Google Meet links"
                  icon={<Video className="w-5 h-5" />}
                  accent="orange"
                />
                <StatCard
                  label="Average Quiz Score"
                  value={quizAttempts.length > 0 ? `${avgQuizScore}%` : '—'}
                  helper={`${quizAttempts.length} attempt${quizAttempts.length === 1 ? '' : 's'}`}
                  icon={<ClipboardCheck className="w-5 h-5" />}
                  accent="slate"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-slate-900">Upcoming Live Classes</h3>
                    <button
                      type="button"
                      onClick={() => goTab('live')}
                      className="text-xs font-semibold text-royal-700 hover:underline cursor-pointer"
                    >
                      View Schedule
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {liveClasses
                      .filter((c) => c.status !== 'Completed')
                      .slice(0, 3)
                      .map((lc) => (
                        <div
                          key={lc.id}
                          className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-royal-700">{lc.subject}</span>
                              <span>·</span>
                              <span className="tabular-nums">{lc.date}</span>
                              <span>·</span>
                              <span>{lc.time}</span>
                            </p>
                            <p className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                              {lc.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Class {lc.classLevel} · {lc.teacher}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleJoinClass(lc.meetUrl, lc.title)}
                            className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                              lc.status === 'Live Now'
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'bg-royal-50 text-royal-700 hover:bg-royal-100'
                            }`}
                          >
                            {lc.status === 'Live Now' ? 'Join Live Class' : 'Join Class'}
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
                  <h3 className="text-base font-bold text-slate-900 mb-1">Subject Completion</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Synced from completed lectures in your assigned courses
                  </p>
                  {progressChartData.length === 0 ? (
                    <p className="text-xs text-slate-500 py-10 text-center">
                      No courses assigned yet. Assign a course in Admin Demo → Manage Students.
                    </p>
                  ) : (
                    <div className="h-[220px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={progressChartData}
                          margin={{ top: 6, right: 8, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                          <XAxis dataKey="subject" tick={{ fontSize: 11, fill: '#475569' }} />
                          <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                          <Tooltip
                            formatter={(val) => [`${val}%`, 'Completed']}
                            contentStyle={{
                              borderRadius: 8,
                              border: '1px solid #e2e8f0',
                              fontSize: 12,
                            }}
                          />
                          <Bar dataKey="completion" fill="#1d4ed8" radius={[6, 6, 0, 0]} maxBarSize={48} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* MY COURSES */}
          {tab === 'courses' && (
            <div className="space-y-6 animate-fade">
              <div>
                <h2 className="text-xl font-bold text-slate-900">My Assigned Courses</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Showing courses assigned to <strong>{activeStudent?.name}</strong>. Changes made
                  in Admin Demo → Manage Students reflect immediately here.
                </p>
              </div>
              {enrolledCourses.length === 0 ? (
                <EmptyState
                  icon={<BookOpen className="w-5 h-5" />}
                  title="No courses assigned yet"
                  description="Switch to Admin Demo, open Manage Students, and assign courses to this student account to see them here."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {enrolledCourses.map((course) => {
                    const lecs = publishedLectures.filter((l) => l.courseId === course.id);
                    const done = lecs.filter((l) => completedLectureIds.includes(l.id)).length;
                    const pct = lecs.length > 0 ? Math.round((done / lecs.length) * 100) : 0;
                    return (
                      <div
                        key={course.id}
                        className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                      >
                        <div className="aspect-[4/3] bg-slate-100">
                          <BrandImage
                            src={course.thumbnail}
                            alt={course.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-5 flex-1 flex flex-col">
                          <p className="text-xs text-slate-500">
                            Class {course.classLevel} · {course.board} · {course.teacher}
                          </p>
                          <h3 className="text-base font-bold text-slate-900 mt-1.5 leading-snug">
                            {course.title}
                          </h3>
                          <div className="mt-4">
                            <div className="flex justify-between text-xs mb-1.5">
                              <span className="text-slate-500 tabular-nums">
                                {done}/{lecs.length} published lectures
                              </span>
                              <span className="font-mono font-semibold text-royal-700 tabular-nums">
                                {pct}%
                              </span>
                            </div>
                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-600 rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                          <div className="mt-5 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setCourseDetail(course)}
                              className="px-3 py-2 text-xs font-semibold text-royal-700 bg-royal-50 hover:bg-royal-100 rounded-lg cursor-pointer"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const firstLec = publishedLectures.find(
                                  (l) => l.courseId === course.id
                                );
                                if (firstLec) setActiveLectureId(firstLec.id);
                                goTab('lectures');
                              }}
                              className="px-3 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
                            >
                              Open Lectures
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* LIVE CLASSES */}
          {tab === 'live' && (
            <div className="space-y-6 animate-fade">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Live Classes Schedule</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Live classes depend on external Google Meet links (sample placeholders used in
                    this demo).
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
                  <button
                    type="button"
                    onClick={() => setLiveScope('my-class')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                      liveScope === 'my-class'
                        ? 'bg-white text-royal-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Class {activeStudent?.classLevel} Only
                  </button>
                  <button
                    type="button"
                    onClick={() => setLiveScope('all')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                      liveScope === 'all'
                        ? 'bg-white text-royal-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All Batches
                  </button>
                </div>
              </div>

              {visibleLiveClasses.length === 0 ? (
                <EmptyState
                  icon={<Calendar className="w-5 h-5" />}
                  title={`No live classes scheduled for Class ${activeStudent?.classLevel}`}
                  description="Switch to 'All Batches' or schedule a class in the Admin/Teacher Portal."
                  action={
                    <button
                      type="button"
                      onClick={() => setLiveScope('all')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-royal-600 rounded-lg cursor-pointer"
                    >
                      Show All Batches
                    </button>
                  }
                />
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="px-5 py-3.5">Class Title</th>
                        <th className="px-4 py-3.5">Subject</th>
                        <th className="px-4 py-3.5">Teacher</th>
                        <th className="px-4 py-3.5">Date & Time</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {visibleLiveClasses.map((lc) => (
                        <tr key={lc.id} className="hover:bg-slate-50/60">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-900">{lc.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5 font-mono truncate max-w-[260px]">
                              {lc.meetUrl}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-xs text-slate-700">
                            {lc.subject}
                            <div className="text-slate-500">Class {lc.classLevel}</div>
                          </td>
                          <td className="px-4 py-4 text-xs text-slate-700">{lc.teacher}</td>
                          <td className="px-4 py-4 text-xs text-slate-700 tabular-nums">
                            <div>{lc.date}</div>
                            <div className="text-slate-500">{lc.time}</div>
                          </td>
                          <td className="px-4 py-4">
                            <StatusLabel
                              label={lc.status}
                              tone={
                                lc.status === 'Live Now'
                                  ? 'success'
                                  : lc.status === 'Scheduled'
                                  ? 'info'
                                  : 'neutral'
                              }
                            />
                          </td>
                          <td className="px-5 py-4 text-right">
                            {lc.status === 'Completed' ? (
                              <span className="text-xs text-slate-400">Ended</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleJoinClass(lc.meetUrl, lc.title)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg whitespace-nowrap cursor-pointer"
                              >
                                Join Class
                                <ExternalLink className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* RECORDED LECTURES */}
          {tab === 'lectures' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start animate-fade">
              <div className="xl:col-span-8 space-y-4">
                {activeLecture ? (
                  <DemoVideoPlayer
                    lecture={activeLecture}
                    isLocked={isLectureLocked(activeLecture.courseId)}
                    completed={completedLectureIds.includes(activeLecture.id)}
                    onToggleComplete={() => {
                      toggleLectureComplete(activeLecture.id);
                      const nowDone = !completedLectureIds.includes(activeLecture.id);
                      notify(
                        nowDone ? 'Lecture marked completed' : 'Marked as incomplete',
                        activeLecture.title,
                        'success'
                      );
                    }}
                    hasPrev={activeLectureIdx > 0}
                    hasNext={activeLectureIdx < orderedLectures.length - 1}
                    onPrev={() => {
                      if (activeLectureIdx > 0) {
                        setActiveLectureId(orderedLectures[activeLectureIdx - 1].id);
                      }
                    }}
                    onNext={() => {
                      if (activeLectureIdx < orderedLectures.length - 1) {
                        setActiveLectureId(orderedLectures[activeLectureIdx + 1].id);
                      }
                    }}
                    onRequestEnroll={() => setUnlockModalOpen(true)}
                  />
                ) : (
                  <EmptyState
                    icon={<PlayCircle className="w-5 h-5" />}
                    title="No lectures available"
                    description="Teachers have not published any recorded lectures yet."
                  />
                )}
              </div>

              {/* Chapter-wise Playlist */}
              <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">Lecture Playlist</h3>
                    <span className="text-xs font-mono text-emerald-700 font-semibold tabular-nums">
                      {overallProgress}% done
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full transition-all"
                      style={{ width: `${overallProgress}%` }}
                    />
                  </div>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={lectureSearch}
                      onChange={(e) => setLectureSearch(e.target.value)}
                      placeholder="Search lectures..."
                      className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-royal-600"
                    />
                  </div>
                </div>

                <div className="max-h-[540px] overflow-y-auto divide-y divide-slate-100">
                  {filteredLectures.length === 0 ? (
                    <p className="p-5 text-xs text-slate-500 text-center">
                      No lectures match “{lectureSearch}”.
                    </p>
                  ) : (
                    filteredLectures.map((lec) => {
                      const locked = isLectureLocked(lec.courseId);
                      const isActive = lec.id === activeLecture?.id;
                      const isDone = completedLectureIds.includes(lec.id);
                      return (
                        <button
                          key={lec.id}
                          type="button"
                          onClick={() => setActiveLectureId(lec.id)}
                          className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                            isActive ? 'bg-royal-50/80' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {locked ? (
                              <Lock className="w-4 h-4 text-slate-400" />
                            ) : isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <PlayCircle
                                className={`w-4 h-4 ${
                                  isActive ? 'text-royal-600' : 'text-slate-400'
                                }`}
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] text-slate-500 truncate">
                              {lec.chapterTitle}
                            </p>
                            <p
                              className={`text-xs font-semibold mt-0.5 leading-snug ${
                                isActive ? 'text-royal-800' : 'text-slate-900'
                              }`}
                            >
                              {lec.title}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
                              {lec.duration}
                              {locked ? ' · Locked' : isDone ? ' · Completed' : ''}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STUDY MATERIALS */}
          {tab === 'materials' && (
            <div className="space-y-6 animate-fade">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Study Materials & Notes</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Simulated downloads generate a sample preview text file locally.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {subjectFilterNames.map((subj) => (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => setMaterialSubject(subj)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap cursor-pointer ${
                        materialSubject === subj
                          ? 'bg-royal-600 text-white border-royal-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {subj}
                    </button>
                  ))}
                </div>
              </div>

              {subjectMaterials.length === 0 ? (
                <EmptyState
                  icon={<FileText className="w-5 h-5" />}
                  title={`No study materials for ${materialSubject}`}
                  description="Upload a simulated handout in the Admin or Teacher Portal to see it appear here."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {subjectMaterials.map((mat) => (
                    <div
                      key={mat.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                          <span className="font-semibold text-royal-700">{mat.subject}</span>
                          <span className="font-mono tabular-nums">{mat.fileSize}</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">
                          {mat.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1.5">
                          {mat.chapter} · Class {mat.classLevel} ({mat.board}) · {mat.pages} pages
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          downloadSampleStudyMaterial(
                            mat.title,
                            mat.chapter,
                            mat.board,
                            mat.classLevel,
                            mat.fileName
                          );
                          notify('Sample preview downloaded', mat.fileName, 'success');
                        }}
                        className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-royal-700 bg-royal-50 hover:bg-royal-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download Preview (Demo)
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ONLINE TESTS */}
          {tab === 'tests' && (
            <div className="animate-fade">
              {activeQuiz ? (
                <QuizRunner quiz={activeQuiz} onExit={() => setActiveQuiz(null)} />
              ) : (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Online MCQ Practice Tests</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Timed quizzes with automatic scoring. Results are saved per demo student in
                      local storage.
                    </p>
                  </div>

                  {quizzes.length === 0 ? (
                    <EmptyState
                      icon={<ClipboardCheck className="w-5 h-5" />}
                      title="No online tests available"
                      description="Create an MCQ test inside the Teacher or Admin Portal."
                    />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {quizzes.map((quiz) => (
                        <div
                          key={quiz.id}
                          className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
                        >
                          <div>
                            <p className="text-xs text-slate-500">
                              <span className="font-semibold text-royal-700">{quiz.subject}</span> ·
                              Class {quiz.classLevel}
                            </p>
                            <h3 className="text-base font-bold text-slate-900 mt-1.5 leading-snug">
                              {quiz.title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
                              {quiz.questions.length} Question
                              {quiz.questions.length === 1 ? '' : 's'} · {quiz.durationMinutes} min
                              timer
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveQuiz(quiz)}
                            className="mt-5 w-full px-4 py-2.5 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
                          >
                            Start Test
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
                    <h3 className="text-base font-bold text-slate-900 mb-4">
                      Recent Test Attempts ({activeStudent?.name})
                    </h3>
                    {quizAttempts.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No attempts recorded for this student yet. Start any quiz above.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[520px]">
                          <thead>
                            <tr className="border-b border-slate-200 text-xs text-slate-500">
                              <th className="pb-2.5 font-semibold">Quiz Title</th>
                              <th className="pb-2.5 font-semibold">Submitted</th>
                              <th className="pb-2.5 font-semibold text-right">Score</th>
                              <th className="pb-2.5 font-semibold text-right">Percentage</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-sm">
                            {quizAttempts.map((att) => (
                              <tr key={att.id}>
                                <td className="py-3 font-medium text-slate-900">{att.quizTitle}</td>
                                <td className="py-3 text-xs text-slate-500 tabular-nums">
                                  {att.submittedAt}
                                </td>
                                <td className="py-3 text-right font-mono text-xs tabular-nums">
                                  {att.score}/{att.total}
                                </td>
                                <td className="py-3 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                                  {att.percentage}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* COURSE PROGRESS */}
          {tab === 'progress' && (
            <div className="space-y-6 animate-fade">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Course Progress Report</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Persisted lecture completion and quiz history for {activeStudent?.name}.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-slate-900">
                    Overall Syllabus Completion
                  </span>
                  <span className="font-mono text-sm font-bold text-emerald-700 tabular-nums">
                    {overallProgress}%
                  </span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2 tabular-nums">
                  {completedCount} of {unlockedLectures.length} lectures in assigned courses marked
                  completed.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-base font-bold text-slate-900 mb-4">Completion by Subject</h3>
                {progressChartData.length === 0 ? (
                  <p className="text-xs text-slate-500">Assign courses to visualize progress.</p>
                ) : (
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={progressChartData}
                        margin={{ top: 8, right: 16, left: -16, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="subject" tick={{ fontSize: 12, fill: '#475569' }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                        <Tooltip formatter={(val) => [`${val}%`, 'Completion']} />
                        <Bar
                          dataKey="completion"
                          fill="#059669"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={56}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* EDITABLE PROFILE */}
          {tab === 'profile' && (
            <div className="max-w-2xl space-y-6 animate-fade">
              <form
                onSubmit={handleProfileSave}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Edit Student Profile</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Updates persist in browser storage and reflect immediately in Admin Demo →
                    Manage Students.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Student Name *
                    </label>
                    <input
                      required
                      value={profileDraft.name}
                      onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Parent / Guardian Name
                    </label>
                    <input
                      value={profileDraft.parentName}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, parentName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                    <input
                      value={profileDraft.phone}
                      onChange={(e) => setProfileDraft({ ...profileDraft, phone: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={profileDraft.email}
                      onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                    <select
                      value={profileDraft.classLevel}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, classLevel: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    >
                      {Array.from({ length: 10 }, (_, i) => i + 1).map((c) => (
                        <option key={c} value={c}>
                          Class {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Board</label>
                    <select
                      value={profileDraft.board}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, board: e.target.value as BoardType })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    >
                      <option value="CBSE">CBSE</option>
                      <option value="ICSE">ICSE</option>
                      <option value="Bihar Board">Bihar Board</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Learning Mode
                  </label>
                  <select
                    value={profileDraft.mode}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        mode: e.target.value as Student['mode'],
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    <option value="Online">Online</option>
                    <option value="Home Tuition">Home Tuition</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>

                {profileError && <p className="text-xs font-medium text-red-600">{profileError}</p>}

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Save Profile Changes
                  </button>
                </div>
              </form>

              <div className="bg-amber-warm-50 border border-amber-warm-200 rounded-xl p-5 text-xs text-amber-warm-900 leading-relaxed">
                <strong>Interactive Demo Note:</strong> This profile uses simulated login and
                browser local storage. Payment receipts, parent dashboard alerts, and mobile apps
                are planned for future production phases.
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Course Details Modal */}
      <Modal
        open={Boolean(courseDetail)}
        onClose={() => setCourseDetail(null)}
        title={courseDetail?.title || ''}
        subtitle={
          courseDetail
            ? `Class ${courseDetail.classLevel} · ${courseDetail.board} · ${courseDetail.subject}`
            : ''
        }
      >
        {courseDetail && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">{courseDetail.description}</p>
            <div>
              <h4 className="text-xs font-bold text-slate-900 mb-2">Course Chapters</h4>
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                {courseDetail.chapters.map((ch) => (
                  <li
                    key={ch.id}
                    className="px-4 py-2.5 text-xs bg-slate-50 flex items-center justify-between"
                  >
                    <span className="font-medium text-slate-800">{ch.title}</span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {ch.lessonsCount} lessons
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCourseDetail(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const first = publishedLectures.find((l) => l.courseId === courseDetail.id);
                  if (first) setActiveLectureId(first.id);
                  setCourseDetail(null);
                  goTab('lectures');
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-royal-600 rounded-lg cursor-pointer"
              >
                Go to Lectures
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Unlock Modal */}
      <Modal
        open={unlockModalOpen}
        onClose={() => setUnlockModalOpen(false)}
        title="Course Not Assigned"
        subtitle="Contact A.K. Home Tuition Classes for enrollment details."
        maxWidth="md"
      >
        <p className="text-sm text-slate-600 leading-relaxed">
          To test unlocking this course in the demo, sign into <strong>Admin Demo</strong>, open{' '}
          <strong>Manage Students</strong>, edit <strong>{activeStudent?.name}</strong>, and check
          this course under Assign Courses. For real admissions, call{' '}
          <strong className="tabular-nums">{CONTACT_INFO.phonePrimary}</strong>.
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => setUnlockModalOpen(false)}
            className="px-4 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
          >
            Got It
          </button>
        </div>
      </Modal>
    </div>
  );
};
