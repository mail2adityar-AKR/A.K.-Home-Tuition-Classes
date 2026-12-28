import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  ClipboardCheck,
  FileText,
  Home,
  Inbox,
  Layers,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  Settings,
  User,
  Users,
  X,
} from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { CONTACT_INFO } from '../../data/assets';
import { AdminOverview } from './admin/AdminOverview';
import {
  LiveClassesManager,
  MaterialsManager,
  QuizzesManager,
  VideosManager,
} from './admin/ContentManagers';
import { CoursesManager } from './admin/CoursesManager';
import {
  EnquiriesManager,
  SettingsManager,
  TeacherProfilePanel,
} from './admin/EnquiriesAndSettings';
import { StudentsManager } from './admin/StudentsManager';

type AdminTab =
  | 'dashboard'
  | 'students'
  | 'courses'
  | 'subjects'
  | 'videos'
  | 'live'
  | 'materials'
  | 'tests'
  | 'enquiries'
  | 'settings'
  | 'profile';

interface NavDef {
  id: AdminTab;
  label: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
  teacherOnly?: boolean;
}

const ALL_NAV: NavDef[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <Home className="w-4 h-4 shrink-0" /> },
  { id: 'students', label: 'Manage Students', icon: <Users className="w-4 h-4 shrink-0" />, adminOnly: true },
  { id: 'courses', label: 'Manage Courses', icon: <BookOpen className="w-4 h-4 shrink-0" /> },
  { id: 'subjects', label: 'Manage Subjects', icon: <Layers className="w-4 h-4 shrink-0" />, adminOnly: true },
  { id: 'videos', label: 'Video Lectures', icon: <PlayCircle className="w-4 h-4 shrink-0" /> },
  { id: 'live', label: 'Live Classes', icon: <Calendar className="w-4 h-4 shrink-0" /> },
  { id: 'materials', label: 'Study Materials', icon: <FileText className="w-4 h-4 shrink-0" /> },
  { id: 'tests', label: 'Online Tests', icon: <ClipboardCheck className="w-4 h-4 shrink-0" /> },
  { id: 'enquiries', label: 'Admission Enquiries', icon: <Inbox className="w-4 h-4 shrink-0" />, adminOnly: true },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4 shrink-0" />, adminOnly: true },
  { id: 'profile', label: 'My Profile', icon: <User className="w-4 h-4 shrink-0" />, teacherOnly: true },
];

export const AdminPortal: React.FC<{ role: 'admin' | 'teacher' }> = ({ role }) => {
  const { currentUser, logout, enquiries } = useLMS();
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = ALL_NAV.filter((item) => {
    if (role === 'admin') return !item.teacherOnly;
    return !item.adminOnly;
  });

  const newEnquiryCount = enquiries.filter((e) => e.status === 'New').length;

  const go = (next: string) => {
    const allowed = navItems.some((n) => n.id === next);
    setTab((allowed ? next : 'dashboard') as AdminTab);
    setMobileOpen(false);
  };

  const renderSidebar = (isMobile: boolean) => (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300 border-r border-slate-800">
      <div className="h-16 px-4 border-b border-slate-800 flex items-center justify-between gap-2">
        {(!collapsed || isMobile) && (
          <div className="min-w-0">
            <p className="font-display text-sm font-extrabold text-white truncate">
              {CONTACT_INFO.shortName}
            </p>
            <p className="text-[11px] text-amber-warm-400 truncate">
              {role === 'admin' ? 'Admin Panel · Interactive Demo' : 'Teacher Portal · Restricted'}
            </p>
          </div>
        )}
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="p-1.5 text-slate-400 hover:bg-slate-800 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg mx-auto cursor-pointer"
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
        {navItems.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-royal-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}
            >
              {item.icon}
              {(!collapsed || isMobile) && (
                <span className="truncate flex-1 text-left">
                  {role === 'teacher' && item.id === 'courses' ? 'My Courses' : item.label}
                </span>
              )}
              {(!collapsed || isMobile) && item.id === 'enquiries' && newEnquiryCount > 0 && (
                <span className="font-mono text-[11px] font-semibold text-amber-warm-300 tabular-nums">
                  {newEnquiryCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800">
        <button
          type="button"
          onClick={logout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-slate-800 hover:text-red-300 transition-colors cursor-pointer ${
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
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderSidebar(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">{renderSidebar(true)}</aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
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
              <p className="text-[11px] font-semibold text-amber-warm-700 truncate">
                {role === 'admin'
                  ? 'Interactive Demo · Simulated Admin Access'
                  : 'Interactive Demo · Restricted Teacher View'}
              </p>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {navItems.find((i) => i.id === tab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold text-slate-900">{currentUser?.name}</p>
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {tab === 'dashboard' && <AdminOverview role={role} onJump={go} />}
          {tab === 'students' && role === 'admin' && <StudentsManager />}
          {tab === 'courses' && <CoursesManager mode="courses" role={role} />}
          {tab === 'subjects' && role === 'admin' && <CoursesManager mode="subjects" role="admin" />}
          {tab === 'videos' && <VideosManager />}
          {tab === 'live' && <LiveClassesManager />}
          {tab === 'materials' && <MaterialsManager />}
          {tab === 'tests' && <QuizzesManager />}
          {tab === 'enquiries' && role === 'admin' && <EnquiriesManager />}
          {tab === 'settings' && role === 'admin' && <SettingsManager />}
          {tab === 'profile' && role === 'teacher' && <TeacherProfilePanel />}
        </main>
      </div>
    </div>
  );
};
