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
import type { Quiz, SubjectName } from '../../types/lms';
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
    currentUser,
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

  // Recorded lecture state
  const publishedLectures = useMemo(() => lectures.filter((l) => l.published), [lectures]);
  const [activeLectureId, setActiveLectureId] = useState<string>(publishedLectures[0]?.id || '');
  const [lectureSearch, setLectureSearch] = useState('');

  // Study material filter
  const [materialSubject, setMaterialSubject] = useState<'All' | SubjectName>('All');

  // Active quiz
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);

  // Unlock modal
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);

  const enrolledCourses = useMemo(
    () => courses.filter((c) => c.published && c.enrolledByDemoStudent),
    [courses]
  );

  const unlockedLectures = useMemo(
    () => publishedLectures.filter((l) => !l.locked),
    [publishedLectures]
  );

  const completedCount = unlockedLectures.filter((l) => completedLectureIds.includes(l.id)).length;
  const overallProgress =
    unlockedLectures.length > 0 ? Math.round((completedCount / unlockedLectures.length) * 100) : 0;

  const filteredLectures = useMemo(() => {
    if (!lectureSearch.trim()) return publishedLectures;
    const q = lectureSearch.toLowerCase();
    return publishedLectures.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.chapterTitle.toLowerCase().includes(q) ||
        l.teacher.toLowerCase().includes(q)
    );
  }, [publishedLectures, lectureSearch]);

  const activeLectureIdx = publishedLectures.findIndex((l) => l.id === activeLectureId);
  const activeLecture = publishedLectures[activeLectureIdx] || publishedLectures[0];

  const subjectMaterials = useMemo(
    () =>
      materials
        .filter((m) => m.published)
        .filter((m) => (materialSubject === 'All' ? true : m.subject === materialSubject)),
    [materials, materialSubject]
  );

  const progressChartData = useMemo(() => {
    return enrolledCourses.map((c) => {
      const courseLecs = publishedLectures.filter((l) => l.courseId === c.id && !l.locked);
      const done = courseLecs.filter((l) => completedLectureIds.includes(l.id)).length;
      const pct = courseLecs.length > 0 ? Math.round((done / courseLecs.length) * 100) : 45;
      return {
        subject: c.subject,
        completion: pct,
      };
    });
  }, [enrolledCourses, publishedLectures, completedLectureIds]);

  const goTab = (next: StudentTab) => {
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
      'Google Meet link ready (Demo)',
      `Placeholder room for "${title}": ${meetUrl}`,
      'info'
    );
  };

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between gap-2">
        {(!collapsed || isMobile) && (
          <div className="min-w-0">
            <p className="font-display text-sm font-extrabold text-royal-700 truncate">
              {CONTACT_INFO.shortName}
            </p>
            <p className="text-[11px] text-slate-500 truncate">Student LMS · Demo</p>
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
    <div className="min-h-screen bg-slate-50 flex">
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
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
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
              <p className="text-xs text-slate-500 truncate">
                Student Portal · Demo Data (Browser Storage)
              </p>
              <h1 className="text-base font-bold text-slate-900 truncate">
                {NAV_ITEMS.find((i) => i.id === tab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold text-slate-900 truncate max-w-[180px]">
                {currentUser?.name}
              </p>
              <p className="text-[11px] text-slate-500">{currentUser?.subtitle}</p>
            </div>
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
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6 animate-fade">
              <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    Welcome back, Aarav
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Class 10 · CBSE Board · Continue your revision from where you left off.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goTab('lectures')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4" />
                  Continue Watching
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  label="Enrolled Courses"
                  value={enrolledCourses.length}
                  helper="Class 10 CBSE core batch"
                  icon={<BookOpen className="w-5 h-5" />}
                  accent="royal"
                />
                <StatCard
                  label="Overall Progress"
                  value={`${overallProgress}%`}
                  helper={`${completedCount} of ${unlockedLectures.length} lectures completed`}
                  icon={<BarChart3 className="w-5 h-5" />}
                  accent="emerald"
                />
                <StatCard
                  label="Upcoming Classes"
                  value={liveClasses.filter((l) => l.status !== 'Completed').length}
                  helper="Via Google Meet links"
                  icon={<Video className="w-5 h-5" />}
                  accent="orange"
                />
                <StatCard
                  label="Average Quiz Score"
                  value={quizAttempts.length > 0 ? `${avgQuizScore}%` : '—'}
                  helper={`${quizAttempts.length} test attempt${quizAttempts.length === 1 ? '' : 's'}`}
                  icon={<ClipboardCheck className="w-5 h-5" />}
                  accent="slate"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Upcoming Live Classes Preview */}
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
                            <p className="text-xs text-slate-500 mt-0.5">{lc.teacher}</p>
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

                {/* Progress Bar Chart */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
                  <h3 className="text-base font-bold text-slate-900 mb-1">Subject Completion</h3>
                  <p className="text-xs text-slate-500 mb-4">Based on completed recorded lectures</p>
                  <div className="h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={progressChartData} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis dataKey="subject" tick={{ fontSize: 12, fill: '#475569' }} />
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
                </div>
              </div>
            </div>
          )}

          {/* MY COURSES */}
          {tab === 'courses' && (
            <div className="space-y-6 animate-fade">
              <div>
                <h2 className="text-xl font-bold text-slate-900">My Enrolled Courses</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Active subjects assigned to your demo student account (Class 10 · CBSE).
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {enrolledCourses.map((course) => {
                  const lecs = publishedLectures.filter((l) => l.courseId === course.id && !l.locked);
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
                            <span className="text-slate-500">Progress</span>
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
                        <button
                          type="button"
                          onClick={() => {
                            const firstLec = publishedLectures.find((l) => l.courseId === course.id);
                            if (firstLec) setActiveLectureId(firstLec.id);
                            goTab('lectures');
                          }}
                          className="mt-5 w-full px-4 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
                        >
                          Open Recorded Lectures
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* LIVE CLASSES */}
          {tab === 'live' && (
            <div className="space-y-6 animate-fade">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Live Classes Schedule</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Sample Google Meet links are used as placeholders for this demo prototype.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[720px]">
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
                    {liveClasses.map((lc) => (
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
            </div>
          )}

          {/* RECORDED LECTURES */}
          {tab === 'lectures' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start animate-fade">
              <div className="xl:col-span-8 space-y-4">
                {activeLecture ? (
                  <DemoVideoPlayer
                    lecture={activeLecture}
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
                    hasNext={activeLectureIdx < publishedLectures.length - 1}
                    onPrev={() => {
                      if (activeLectureIdx > 0) {
                        setActiveLectureId(publishedLectures[activeLectureIdx - 1].id);
                      }
                    }}
                    onNext={() => {
                      if (activeLectureIdx < publishedLectures.length - 1) {
                        setActiveLectureId(publishedLectures[activeLectureIdx + 1].id);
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
                            {lec.locked ? (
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
                              {lec.locked ? ' · Locked' : isDone ? ' · Completed' : ''}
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
                    Subject-wise chapter handouts (downloads generate a sample demo preview file).
                  </p>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {(['All', 'Mathematics', 'Science', 'English', 'Hindi', 'Social Science'] as const).map(
                    (subj) => (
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
                    )
                  )}
                </div>
              </div>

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
                      <h3 className="text-sm font-bold text-slate-900 leading-snug">{mat.title}</h3>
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
                        notify('Sample handout downloaded', mat.fileName, 'success');
                      }}
                      className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-royal-700 bg-royal-50 hover:bg-royal-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download PDF (Demo)
                    </button>
                  </div>
                ))}
              </div>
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
                      Timed chapter quizzes with instant automatic score calculation and answers.
                    </p>
                  </div>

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
                            {quiz.questions.length} Questions · {quiz.durationMinutes} min timer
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

                  {/* Past Results */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
                    <h3 className="text-base font-bold text-slate-900 mb-4">
                      Recent Test Attempts
                    </h3>
                    {quizAttempts.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        You have not submitted any tests yet. Start any quiz above.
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
                  Track your lecture completion and quiz scores (demo figures stored locally).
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
                  {completedCount} of {unlockedLectures.length} accessible recorded lectures marked
                  completed.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-base font-bold text-slate-900 mb-4">Completion by Subject</h3>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={progressChartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="subject" tick={{ fontSize: 12, fill: '#475569' }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                      <Tooltip formatter={(val) => [`${val}%`, 'Completion']} />
                      <Bar dataKey="completion" fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={56} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE */}
          {tab === 'profile' && (
            <div className="max-w-2xl space-y-6 animate-fade">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-xl font-bold text-slate-900 mb-1">Student Profile</h2>
                <p className="text-xs text-slate-500 mb-6">Demo account details (read-only sample)</p>
                <dl className="divide-y divide-slate-100 text-sm">
                  {[
                    ['Student Name', 'Aarav Kumar (Demo)'],
                    ['Class & Board', 'Class 10 · CBSE'],
                    ['Parent Name', 'Ramesh Prasad'],
                    ['Learning Mode', 'Hybrid (Online + Phulwari Sharif Home Tuition)'],
                    ['Registered Email', 'aarav.demo@example.com'],
                    ['Institute Contact', `${CONTACT_INFO.phonePrimary} · ${CONTACT_INFO.email}`],
                  ].map(([k, v]) => (
                    <div key={k} className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="text-slate-500">{k}</dt>
                      <dd className="font-semibold text-slate-900">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="bg-amber-warm-50 border border-amber-warm-200 rounded-xl p-5 text-xs text-amber-warm-900 leading-relaxed">
                <strong>Coming Soon in Phase 2:</strong> Parent dashboard login, Android/iOS apps,
                automated attendance, and online fee receipts.
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Unlock Modal */}
      <Modal
        open={unlockModalOpen}
        onClose={() => setUnlockModalOpen(false)}
        title="Unlock Full Course Access"
        subtitle="Contact A.K. Home Tuition Classes for batch pricing and enrollment."
        maxWidth="md"
      >
        <p className="text-sm text-slate-600 leading-relaxed">
          This lecture belongs to an additional subject batch not currently assigned to the demo
          student profile. Please call{' '}
          <strong className="text-slate-900 tabular-nums">{CONTACT_INFO.phonePrimary}</strong> or
          message us on WhatsApp to enquire about adding this course.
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
