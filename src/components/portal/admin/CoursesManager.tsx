import React, { useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { useLMS } from '../../../context/LMSContext';
import { SUBJECT_THUMBNAILS } from '../../../data/assets';
import type { BoardType, Course, SubjectName } from '../../../types/lms';
import { BrandImage, Modal, StatusLabel } from '../../common/UI';

const ALL_SUBJECTS: SubjectName[] = [
  'Mathematics',
  'Science',
  'English',
  'Hindi',
  'Social Science',
];

export const CoursesManager: React.FC<{ mode?: 'courses' | 'subjects' }> = ({ mode = 'courses' }) => {
  const { courses, addCourse, updateCourse, toggleCoursePublished, deleteCourse } = useLMS();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [chapterDraft, setChapterDraft] = useState('');

  const [form, setForm] = useState({
    title: '',
    classLevel: 10,
    board: 'CBSE' as BoardType,
    subject: 'Mathematics' as SubjectName,
    lessonsCount: 24,
    teacher: 'A.K. Sir',
    description: '',
    chapters: [{ id: 'ch-new-1', title: 'Ch 1: Introduction & Core Concepts', lessonsCount: 5 }],
  });

  if (mode === 'subjects') {
    return (
      <div className="space-y-5 animate-fade">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Manage Subjects</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Overview of the 5 core subjects offered across Class 1 to Class 10.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ALL_SUBJECTS.map((subj) => {
            const subjCourses = courses.filter((c) => c.subject === subj);
            const totalLessons = subjCourses.reduce((acc, c) => acc + c.lessonsCount, 0);
            const classesCovered = Array.from(new Set(subjCourses.map((c) => c.classLevel))).sort(
              (a, b) => a - b
            );
            return (
              <div key={subj} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="aspect-[16/9] bg-slate-100">
                  <BrandImage
                    src={SUBJECT_THUMBNAILS[subj]}
                    alt={subj}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-base font-bold text-slate-900">{subj}</h3>
                  <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                    {subjCourses.length} course{subjCourses.length === 1 ? '' : 's'} ·{' '}
                    {totalLessons} total lessons
                  </p>
                  <p className="text-xs text-slate-600 mt-2">
                    Active batches:{' '}
                    {classesCovered.length > 0
                      ? classesCovered.map((c) => `Class ${c}`).join(', ')
                      : 'None yet'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const openAdd = () => {
    setEditing(null);
    setChapterDraft('');
    setForm({
      title: '',
      classLevel: 10,
      board: 'CBSE',
      subject: 'Mathematics',
      lessonsCount: 24,
      teacher: 'A.K. Sir',
      description: '',
      chapters: [{ id: `ch-${Date.now()}`, title: 'Ch 1: Core Fundamentals', lessonsCount: 5 }],
    });
    setModalOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditing(course);
    setChapterDraft('');
    setForm({
      title: course.title,
      classLevel: course.classLevel,
      board: course.board,
      subject: course.subject,
      lessonsCount: course.lessonsCount,
      teacher: course.teacher,
      description: course.description,
      chapters: course.chapters,
    });
    setModalOpen(true);
  };

  const addChapter = () => {
    if (!chapterDraft.trim()) return;
    setForm((prev) => ({
      ...prev,
      chapters: [
        ...prev.chapters,
        { id: `ch-${Date.now()}`, title: chapterDraft.trim(), lessonsCount: 4 },
      ],
    }));
    setChapterDraft('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const thumbnail = SUBJECT_THUMBNAILS[form.subject];
    if (editing) {
      updateCourse(editing.id, { ...form, thumbnail });
    } else {
      addCourse({
        ...form,
        thumbnail,
        published: true,
        featured: false,
        enrolledByDemoStudent: false,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Manage Courses</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Create courses, add chapters, edit details, and publish or unpublish from the catalog.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create Course
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[780px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="px-5 py-3.5">Course Title</th>
              <th className="px-4 py-3.5">Class / Board</th>
              <th className="px-4 py-3.5">Subject</th>
              <th className="px-4 py-3.5">Chapters</th>
              <th className="px-4 py-3.5">Lessons</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {courses.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-slate-900">{c.title}</p>
                  <p className="text-xs text-slate-500">{c.teacher}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-700">
                  Class {c.classLevel} · {c.board}
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-700">{c.subject}</td>
                <td className="px-4 py-3.5 text-xs font-mono tabular-nums text-slate-700">
                  {c.chapters.length}
                </td>
                <td className="px-4 py-3.5 text-xs font-mono tabular-nums text-slate-700">
                  {c.lessonsCount}
                </td>
                <td className="px-4 py-3.5">
                  <StatusLabel
                    label={c.published ? 'Published' : 'Draft'}
                    tone={c.published ? 'success' : 'neutral'}
                  />
                </td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                      aria-label={`Edit ${c.title}`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCoursePublished(c.id)}
                      className="px-2.5 py-1 text-xs font-semibold border border-slate-200 rounded-md hover:bg-slate-100 text-slate-700 cursor-pointer"
                    >
                      {c.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCourse(c.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      aria-label={`Delete ${c.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Course' : 'Create New Course'}
        subtitle="Fees are never displayed publicly — shown as Contact for Pricing."
        maxWidth="xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Course Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Class 8 Science NCERT Complete Course"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
              <select
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value as SubjectName })}
                className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
              >
                {ALL_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Teacher</label>
              <input
                value={form.teacher}
                onChange={(e) => setForm({ ...form, teacher: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Total Lessons</label>
              <input
                type="number"
                min={1}
                value={form.lessonsCount}
                onChange={(e) => setForm({ ...form, lessonsCount: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Chapters ({form.chapters.length})
            </label>
            <div className="flex gap-2 mb-2">
              <input
                value={chapterDraft}
                onChange={(e) => setChapterDraft(e.target.value)}
                placeholder="Add chapter title..."
                className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
              <button
                type="button"
                onClick={addChapter}
                className="px-3 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Add
              </button>
            </div>
            <ul className="space-y-1 max-h-28 overflow-y-auto">
              {form.chapters.map((ch) => (
                <li
                  key={ch.id}
                  className="flex items-center justify-between text-xs bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5"
                >
                  <span className="truncate">{ch.title}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        chapters: prev.chapters.filter((item) => item.id !== ch.id),
                      }))
                    }
                    className="text-red-500 hover:underline ml-2 shrink-0 cursor-pointer"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>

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
              {editing ? 'Save Course' : 'Publish Course'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
