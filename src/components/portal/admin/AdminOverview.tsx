import React from 'react';
import { BookOpen, Inbox, PlayCircle, Users, Video } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLMS } from '../../../context/LMSContext';
import { ENROLLMENT_CHART_DATA } from '../../../data/seedData';
import { StatCard, StatusLabel } from '../../common/UI';

interface AdminOverviewProps {
  role: 'admin' | 'teacher';
  onJump: (tab: string) => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({ role, onJump }) => {
  const { students, courses, lectures, liveClasses, enquiries } = useLMS();

  const activeCoursesCount = courses.filter((c) => c.published).length;
  const upcomingClassesCount = liveClasses.filter((l) => l.status !== 'Completed').length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;

  return (
    <div className="space-y-6 animate-fade">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-amber-warm-700 mb-1">
            All Figures Below Are Demo Data (Local Browser State)
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {role === 'admin' ? 'Institute Administration Overview' : 'Teacher Faculty Dashboard'}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onJump('live')}
            className="px-3.5 py-2 text-xs font-semibold text-royal-700 bg-royal-50 hover:bg-royal-100 rounded-lg whitespace-nowrap cursor-pointer"
          >
            Schedule Class
          </button>
          <button
            type="button"
            onClick={() => onJump('videos')}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg whitespace-nowrap cursor-pointer"
          >
            Add Lecture
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard
          label="Total Students (Demo)"
          value={students.length}
          helper={`${students.filter((s) => s.active).length} active`}
          icon={<Users className="w-5 h-5" />}
          accent="royal"
        />
        <StatCard
          label="Active Courses"
          value={activeCoursesCount}
          helper={`${courses.length} total courses`}
          icon={<BookOpen className="w-5 h-5" />}
          accent="emerald"
        />
        <StatCard
          label="Recorded Lectures"
          value={lectures.length}
          helper={`${lectures.filter((l) => l.published).length} published`}
          icon={<PlayCircle className="w-5 h-5" />}
          accent="royal"
        />
        <StatCard
          label="Upcoming Classes"
          value={upcomingClassesCount}
          helper="Google Meet scheduled"
          icon={<Video className="w-5 h-5" />}
          accent="orange"
        />
        <StatCard
          label="New Enquiries"
          value={newEnquiriesCount}
          helper={`${enquiries.length} total leads`}
          icon={<Inbox className="w-5 h-5" />}
          accent="slate"
        />
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Enrollment & Enquiry Trend</h3>
              <p className="text-xs text-slate-500">Monthly illustrative demo figures (Jul–Dec)</p>
            </div>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ENROLLMENT_CHART_DATA} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="royalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.16} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="students"
                  name="Active Students (Demo)"
                  stroke="#1d4ed8"
                  strokeWidth={2}
                  fill="url(#royalGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="enquiries"
                  name="Enquiries (Demo)"
                  stroke="#059669"
                  strokeWidth={2}
                  fill="url(#emeraldGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">
              {role === 'admin' ? 'Latest Admission Enquiries' : 'Next Live Classes'}
            </h3>
            <button
              type="button"
              onClick={() => onJump(role === 'admin' ? 'enquiries' : 'live')}
              className="text-xs font-semibold text-royal-700 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          {role === 'admin' ? (
            <div className="divide-y divide-slate-100">
              {enquiries.slice(0, 4).map((e) => (
                <div key={e.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{e.studentName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Class {e.classLevel} · {e.board} · {e.parentName}
                    </p>
                  </div>
                  <StatusLabel
                    label={e.status}
                    tone={
                      e.status === 'Enrolled'
                        ? 'success'
                        : e.status === 'New'
                        ? 'warning'
                        : 'info'
                    }
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {liveClasses.slice(0, 4).map((lc) => (
                <div key={lc.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{lc.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {lc.date} · {lc.time}
                    </p>
                  </div>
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
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
