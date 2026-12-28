import React, { useMemo, useState } from 'react';
import { Edit2, ExternalLink, Plus, Search, Users } from 'lucide-react';
import { useLMS } from '../../../context/LMSContext';
import { isValidPhone } from '../../../services/lmsRepository';
import type { BoardType, Student } from '../../../types/lms';
import { EmptyState, Modal, StatusLabel } from '../../common/UI';

export const StudentsManager: React.FC = () => {
  const { students, courses, addStudent, updateStudent, toggleStudentActive, loginAsRole } =
    useLMS();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState<{
    name: string;
    parentName: string;
    phone: string;
    email: string;
    classLevel: number;
    board: BoardType;
    mode: Student['mode'];
    enrolledCourseIds: string[];
  }>({
    name: '',
    parentName: '',
    phone: '',
    email: '',
    classLevel: 10,
    board: 'CBSE',
    mode: 'Online',
    enrolledCourseIds: [],
  });

  const filtered = useMemo(() => {
    if (!search.trim()) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        `class ${s.classLevel}`.includes(q)
    );
  }, [students, search]);

  const openAdd = () => {
    setEditing(null);
    setFormError('');
    setForm({
      name: '',
      parentName: '',
      phone: '',
      email: '',
      classLevel: 10,
      board: 'CBSE',
      mode: 'Online',
      enrolledCourseIds: courses.slice(0, 1).map((c) => c.id),
    });
    setModalOpen(true);
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setFormError('');
    setForm({
      name: s.name,
      parentName: s.parentName,
      phone: s.phone,
      email: s.email,
      classLevel: s.classLevel,
      board: s.board,
      mode: s.mode,
      enrolledCourseIds: s.enrolledCourseIds,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('Student name is required.');
      return;
    }
    if (form.phone.trim() && !isValidPhone(form.phone)) {
      setFormError('Enter a valid 10-digit phone number.');
      return;
    }
    setFormError('');
    if (editing) {
      updateStudent(editing.id, form);
    } else {
      addStudent({ ...form, active: true });
    }
    setModalOpen(false);
  };

  const toggleCourseAssign = (courseId: string) => {
    setForm((prev) => ({
      ...prev,
      enrolledCourseIds: prev.enrolledCourseIds.includes(courseId)
        ? prev.enrolledCourseIds.filter((id) => id !== courseId)
        : [...prev.enrolledCourseIds, courseId],
    }));
  };

  return (
    <div className="space-y-5 animate-fade">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Manage Students</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Assign courses to any student here — they unlock immediately inside that student’s
            Student Portal view.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Student
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student, parent, phone, or class..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-royal-600"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-5 h-5" />}
          title="No matching students"
          description={`No students match “${search}”. Clear your search or add a new student.`}
          action={
            <button
              type="button"
              onClick={() => setSearch('')}
              className="px-4 py-2 text-xs font-semibold text-white bg-royal-600 rounded-lg cursor-pointer"
            >
              Clear Search
            </button>
          }
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-5 py-3.5">Student</th>
                <th className="px-4 py-3.5">Class & Board</th>
                <th className="px-4 py-3.5">Parent & Phone</th>
                <th className="px-4 py-3.5">Mode</th>
                <th className="px-4 py-3.5">Courses</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700">
                    Class {s.classLevel} · {s.board}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700">
                    <div>{s.parentName}</div>
                    <div className="text-slate-500 tabular-nums">{s.phone}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700">{s.mode}</td>
                  <td className="px-4 py-3.5 text-xs font-mono tabular-nums text-slate-700">
                    {s.enrolledCourseIds.length} assigned
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusLabel
                      label={s.active ? 'Active' : 'Inactive'}
                      tone={s.active ? 'success' : 'danger'}
                    />
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => loginAsRole('student', s.id)}
                        title="Open Student Portal as this student"
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-royal-700 bg-royal-50 hover:bg-royal-100 rounded-md cursor-pointer"
                      >
                        Preview
                        <ExternalLink className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(s)}
                        className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                        aria-label={`Edit ${s.name}`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStudentActive(s.id)}
                        className="px-2.5 py-1 text-xs font-semibold border border-slate-200 rounded-md hover:bg-slate-100 text-slate-700 cursor-pointer"
                      >
                        {s.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Student' : 'Add New Student (Demo)'}
        subtitle="Changes persist locally and sync directly with Student Portal."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Student Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Parent Name</label>
              <input
                value={form.parentName}
                onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98XXXXXXXX"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="student@example.com"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
              <select
                value={form.classLevel}
                onChange={(e) => setForm({ ...form, classLevel: Number(e.target.value) })}
                className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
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
                value={form.board}
                onChange={(e) => setForm({ ...form, board: e.target.value as BoardType })}
                className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
              >
                <option value="CBSE">CBSE</option>
                <option value="ICSE">ICSE</option>
                <option value="Bihar Board">Bihar Board</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mode</label>
              <select
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value as Student['mode'] })}
                className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
              >
                <option value="Online">Online</option>
                <option value="Home Tuition">Home Tuition</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Assign Courses ({form.enrolledCourseIds.length} selected)
            </label>
            <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
              {courses.map((c) => (
                <label
                  key={c.id}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-slate-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={form.enrolledCourseIds.includes(c.id)}
                    onChange={() => toggleCourseAssign(c.id)}
                    className="accent-royal-600"
                  />
                  <span className="font-medium text-slate-800 truncate">{c.title}</span>
                  <span className="text-slate-400 ml-auto shrink-0">Class {c.classLevel}</span>
                </label>
              ))}
            </div>
          </div>

          {formError && <p className="text-xs font-medium text-red-600">{formError}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
            >
              {editing ? 'Save Changes' : 'Create Student'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
