import React, { useState } from 'react';
import { ArrowRight, BookOpen, GraduationCap, Shield, UserCheck } from 'lucide-react';
import { DEMO_ACCOUNTS, useLMS } from '../../context/LMSContext';
import { CONTACT_INFO } from '../../data/assets';
import type { PublicPage, UserRole } from '../../types/lms';

interface DemoLoginPageProps {
  onNavigate: (page: PublicPage) => void;
}

export const DemoLoginPage: React.FC<DemoLoginPageProps> = ({ onNavigate }) => {
  const { loginAsRole, resetDemoData } = useLMS();
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [email, setEmail] = useState(DEMO_ACCOUNTS.student.email);
  const [password, setPassword] = useState('••••••••');

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(DEMO_ACCOUNTS[role].email);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAsRole(selectedRole);
  };

  const roles: {
    role: UserRole;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accent: string;
    points: string[];
  }[] = [
    {
      role: 'student',
      title: 'Student Demo',
      subtitle: 'Class 10 · CBSE Learning Portal',
      icon: <GraduationCap className="w-5 h-5 text-royal-600" />,
      accent: 'bg-royal-50 border-royal-200',
      points: [
        'Recorded lecture player & playlist',
        'Live Google Meet schedule & join links',
        'PDF study notes & timed MCQ quizzes',
      ],
    },
    {
      role: 'admin',
      title: 'Admin Demo',
      subtitle: 'Institute Management Console',
      icon: <Shield className="w-5 h-5 text-emerald-600" />,
      accent: 'bg-emerald-50 border-emerald-200',
      points: [
        'Manage students, courses & subjects',
        'Publish videos, live classes & PDFs',
        'Review & update admission enquiries',
      ],
    },
    {
      role: 'teacher',
      title: 'Teacher Demo',
      subtitle: 'Faculty Content Workspace',
      icon: <UserCheck className="w-5 h-5 text-amber-warm-600" />,
      accent: 'bg-amber-warm-50 border-amber-warm-200',
      points: [
        'Upload lecture links & study handouts',
        'Schedule upcoming Google Meet classes',
        'Create MCQ tests for assigned batches',
      ],
    },
  ];

  return (
    <div className="min-h-[82vh] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="max-w-5xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold text-royal-700 mb-2">
            Demo Version · Interactive LMS Access
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Explore {CONTACT_INFO.shortName} Portals
          </h1>
          <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
            Choose any one-click role below to preview the Student LMS, Admin Panel, or Teacher
            Workspace. No real production authentication or backend database is used in this demo.
          </p>
        </div>

        {/* Three One-Click Demo Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {roles.map((item) => (
            <div
              key={item.role}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-royal-300 transition-colors"
            >
              <div>
                <div className={`w-10 h-10 rounded-lg border flex items-center justify-center mb-4 ${item.accent}`}>
                  {item.icon}
                </div>
                <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{item.subtitle}</p>
                <ul className="mt-4 space-y-2 text-xs text-slate-600">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => loginAsRole(item.role)}
                className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg transition-colors cursor-pointer"
              >
                Enter {item.title}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Optional Standard Student/Staff Login Form Preview */}
        <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
          <h3 className="text-base font-bold text-slate-900">Sign In Form Preview (Demo Mode)</h3>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            Simulated login screen showing how enrolled students and staff will access the live MVP.
          </p>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {(['student', 'admin', 'teacher'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleSelectRole(r)}
                  className={`py-1.5 text-xs font-semibold rounded-md capitalize transition-colors cursor-pointer ${
                    selectedRole === r
                      ? 'bg-white text-royal-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email / Student ID
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-royal-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-royal-600"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                ← Back to Website
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Continue as {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}
              </button>
            </div>
          </form>
        </div>

        {/* Demo Transparency Disclosure */}
        <div className="max-w-3xl mx-auto mt-8 bg-amber-warm-50 border border-amber-warm-200 rounded-xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
            <h3 className="text-xs font-bold text-amber-warm-900">
              Interactive Demo — Transparency & Limitations
            </h3>
            <button
              type="button"
              onClick={resetDemoData}
              className="text-xs font-semibold text-red-700 hover:underline self-start sm:self-auto cursor-pointer"
            >
              Reset Demo Data
            </button>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-amber-warm-900/90">
            <li>· Authentication is simulated (no passwords verified)</li>
            <li>· All data is stored locally in your browser</li>
            <li>· File uploads (videos/PDFs) are simulated</li>
            <li>· Video hosting & DRM are not connected</li>
            <li>· Payment gateway is not connected</li>
            <li>· Live classes rely on external meeting links</li>
            <li>· Production security/RBAC is not implemented</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
