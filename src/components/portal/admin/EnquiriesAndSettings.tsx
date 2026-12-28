import React, { useState } from 'react';
import { Inbox, MessageCircle, Phone, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useLMS } from '../../../context/LMSContext';
import { COMING_SOON_MODULES } from '../../../data/seedData';
import type { EnquiryStatus } from '../../../types/lms';
import { EmptyState, StatusLabel } from '../../common/UI';

export const EnquiriesManager: React.FC = () => {
  const { enquiries, updateEnquiryStatus, deleteEnquiry } = useLMS();
  const [filterStatus, setFilterStatus] = useState<'All' | EnquiryStatus>('All');

  const rows =
    filterStatus === 'All' ? enquiries : enquiries.filter((e) => e.status === filterStatus);

  return (
    <div className="space-y-5 animate-fade">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Admission Enquiries</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track new admission leads from the website enquiry form and follow up via call or
            WhatsApp.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto max-w-full">
          {(['All', 'New', 'Contacted', 'Demo Scheduled', 'Enrolled'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                filterStatus === st
                  ? 'bg-white text-royal-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Inbox className="w-5 h-5" />}
          title={`No ${filterStatus === 'All' ? '' : filterStatus.toLowerCase() + ' '}enquiries`}
          description="Submit an enquiry on the Contact page or via Book Free Demo to see it appear here immediately."
          action={
            filterStatus !== 'All' ? (
              <button
                type="button"
                onClick={() => setFilterStatus('All')}
                className="px-4 py-2 text-xs font-semibold text-white bg-royal-600 rounded-lg cursor-pointer"
              >
                Show All Enquiries
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-5 py-3.5">Student & Parent</th>
                <th className="px-4 py-3.5">Phone</th>
                <th className="px-4 py-3.5">Interested Class</th>
                <th className="px-4 py-3.5">Notes</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rows.map((enq) => {
                const cleanPhone = enq.phone.replace(/[^\d+]/g, '');
                const waPhone = enq.phone.replace(/\D/g, '');
                return (
                  <tr key={enq.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{enq.studentName}</p>
                      <p className="text-xs text-slate-500">Parent: {enq.parentName}</p>
                    </td>
                    <td className="px-4 py-4 text-xs font-mono tabular-nums text-slate-700">
                      {enq.phone}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-700">
                      <div>
                        Class {enq.classLevel} · {enq.board}
                      </div>
                      <div className="text-slate-500">{enq.preferredMode}</div>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600 max-w-[220px]">
                      <p className="line-clamp-2">{enq.message}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                        {enq.createdAt}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <select
                        value={enq.status}
                        onChange={(e) =>
                          updateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                        }
                        aria-label={`Update status for ${enq.studentName}`}
                        className="text-xs font-semibold border border-slate-200 rounded-md px-2 py-1.5 bg-white"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Demo Scheduled">Demo Scheduled</option>
                        <option value="Enrolled">Enrolled</option>
                      </select>
                      <div className="mt-1">
                        <StatusLabel
                          label={enq.status}
                          tone={
                            enq.status === 'Enrolled'
                              ? 'success'
                              : enq.status === 'New'
                              ? 'warning'
                              : 'info'
                          }
                        />
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={`tel:${cleanPhone}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-royal-700 bg-royal-50 hover:bg-royal-100 rounded-md"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          Call
                        </a>
                        <a
                          href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                            `Hello ${enq.parentName}, following up from A.K. Home Tuition Classes regarding Class ${enq.classLevel} (${enq.board}) for ${enq.studentName}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() => deleteEnquiry(enq.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                          aria-label={`Delete enquiry for ${enq.studentName}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export const TeacherProfilePanel: React.FC = () => {
  const { teacherProfile, updateTeacherProfile } = useLMS();
  const [form, setForm] = useState(teacherProfile);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    updateTeacherProfile(form);
  };

  return (
    <div className="space-y-6 animate-fade max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Faculty Profile</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Simulated teacher role view — global admin settings, student management, and admission
          enquiries are restricted to Admin Demo.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Specialization
            </label>
            <input
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Short Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg resize-none"
          />
        </div>
        <div className="flex justify-end pt-1">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </button>
        </div>
      </form>

      <div className="bg-amber-warm-50 border border-amber-warm-200 rounded-xl p-5 text-xs text-amber-warm-900 leading-relaxed">
        <strong>Simulated Access Control Notice:</strong> Teacher permissions in this prototype are
        UI-level only for demonstration. Production RBAC must be enforced server-side.
      </div>
    </div>
  );
};

export const SettingsManager: React.FC = () => {
  const { settings, updateSettings, resetDemoData } = useLMS();
  const [form, setForm] = useState(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="space-y-6 animate-fade max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Institute Settings (Admin Only)</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage basic brand details stored locally in your browser for this demo.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Institute Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Phone</label>
            <input
              value={form.phonePrimary}
              onChange={(e) => setForm({ ...form, phonePrimary: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Alternate Phone</label>
            <input
              value={form.phoneAlternate}
              onChange={(e) => setForm({ ...form, phoneAlternate: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Demo Data
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
          >
            Save Settings
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="text-base font-bold text-slate-900">
          Future-Ready Platform Modules (Coming Soon)
        </h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">
          These integrations are outside the ₹30,000 MVP demo scope and planned as future upgrades.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {COMING_SOON_MODULES.map((m) => (
            <div key={m.title} className="border border-slate-200 rounded-lg p-3.5 bg-slate-50">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-900">{m.title}</p>
                <span className="text-[11px] font-semibold text-amber-warm-700 shrink-0">
                  Coming Soon
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
