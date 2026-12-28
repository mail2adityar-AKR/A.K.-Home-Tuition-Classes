import React, { useState } from 'react';
import { FileUp, Plus, Trash2, UploadCloud } from 'lucide-react';
import { useLMS } from '../../../context/LMSContext';
import { SUBJECT_THUMBNAILS } from '../../../data/assets';
import type { BoardType, LiveClass, SubjectName } from '../../../types/lms';
import { BrandImage, StatusLabel } from '../../common/UI';

const SUBJECTS: SubjectName[] = ['Mathematics', 'Science', 'English', 'Hindi', 'Social Science'];

/* ==================== VIDEO LECTURE MANAGEMENT ==================== */
export const VideosManager: React.FC = () => {
  const { courses, lectures, addLecture, toggleLecturePublished, deleteLecture } = useLMS();
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState(courses[0]?.id || '');
  const [chapterTitle, setChapterTitle] = useState('Ch 1: Core Concepts');
  const [videoUrl, setVideoUrl] = useState('demo://interactive-lecture');
  const [duration, setDuration] = useState('25:00');
  const [simulatedFile, setSimulatedFile] = useState('');

  const selectedCourse = courses.find((c) => c.id === courseId) || courses[0];
  const previewThumb = selectedCourse ? selectedCourse.thumbnail : SUBJECT_THUMBNAILS.Mathematics;

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !selectedCourse) return;
    addLecture({
      courseId: selectedCourse.id,
      chapterId: `ch-${Date.now()}`,
      chapterTitle: chapterTitle.trim() || 'General Chapter',
      title: title.trim(),
      duration: duration.trim() || '20:00',
      videoUrl: videoUrl.trim() || 'demo://interactive-lecture',
      thumbnail: previewThumb,
      teacher: selectedCourse.teacher,
      description: `Recorded lesson for ${selectedCourse.title}. Uploaded via Demo Content Manager.`,
      keyPoints: ['Concept explanation & examples', 'Exam practice questions'],
      published: true,
      locked: false,
    });
    setTitle('');
    setSimulatedFile('');
  };

  return (
    <div className="space-y-6 animate-fade">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Video Lecture Management</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Add video URLs or simulate video file uploads. No real cloud video hosting or DRM is used
          in this prototype.
        </p>
      </div>

      <form
        onSubmit={handlePublish}
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        <div className="lg:col-span-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Video Title *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., 2.2 Quadratic Formula Practice"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course</label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Chapter</label>
              <input
                value={chapterTitle}
                onChange={(e) => setChapterTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Video URL</label>
              <input
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://...mp4 or demo://"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration</label>
              <input
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="25:00"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums"
              />
            </div>
          </div>

          <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-4 bg-slate-50 hover:border-royal-300 transition-colors cursor-pointer">
            <UploadCloud className="w-5 h-5 text-royal-600 mb-1" />
            <span className="text-xs font-semibold text-slate-700">
              {simulatedFile || 'Click to simulate video upload (.mp4)'}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5">
              Simulated interface — no large file leaves your browser
            </span>
            <input
              type="file"
              accept="video/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setSimulatedFile(`Selected (Simulated): ${f.name}`);
              }}
            />
          </label>
        </div>

        <div className="lg:col-span-4 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-1.5">Thumbnail Preview</p>
            <div className="aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <BrandImage
                src={previewThumb}
                alt="Lecture thumbnail preview"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Publish Lecture
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="px-5 py-3">Lecture Title</th>
              <th className="px-4 py-3">Chapter</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {lectures.map((lec) => (
              <tr key={lec.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-slate-900">{lec.title}</p>
                  <p className="text-xs text-slate-500">{lec.teacher}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-600">{lec.chapterTitle}</td>
                <td className="px-4 py-3.5 text-xs font-mono tabular-nums text-slate-700">
                  {lec.duration}
                </td>
                <td className="px-4 py-3.5">
                  <StatusLabel
                    label={lec.published ? 'Published' : 'Hidden'}
                    tone={lec.published ? 'success' : 'neutral'}
                  />
                </td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleLecturePublished(lec.id)}
                      className="px-2.5 py-1 text-xs font-semibold border border-slate-200 rounded-md hover:bg-slate-100 cursor-pointer"
                    >
                      {lec.published ? 'Hide' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteLecture(lec.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      aria-label={`Delete ${lec.title}`}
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
    </div>
  );
};

/* ==================== LIVE CLASS SCHEDULING ==================== */
export const LiveClassesManager: React.FC = () => {
  const { liveClasses, addLiveClass, updateLiveClassStatus, deleteLiveClass } = useLMS();
  const [form, setForm] = useState({
    title: '',
    subject: 'Mathematics' as SubjectName,
    classLevel: 10,
    board: 'CBSE' as BoardType,
    teacher: 'A.K. Sir',
    date: '2026-12-30',
    time: '05:00 PM – 06:00 PM',
    meetUrl: 'https://meet.google.com/demo-ak-session',
  });

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addLiveClass({ ...form, status: 'Scheduled' });
    setForm((prev) => ({ ...prev, title: '' }));
  };

  return (
    <div className="space-y-6 animate-fade">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Live Class Scheduling</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Schedule classes with sample Google Meet links. Students see these immediately in their
          portal.
        </p>
      </div>

      <form
        onSubmit={handleSchedule}
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Class Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Algebra Word Problems Revision"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
            <select
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value as SubjectName })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Teacher</label>
            <input
              value={form.teacher}
              onChange={(e) => setForm({ ...form, teacher: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
            <input
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Google Meet URL (Placeholder)
            </label>
            <input
              value={form.meetUrl}
              onChange={(e) => setForm({ ...form, meetUrl: e.target.value })}
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg whitespace-nowrap cursor-pointer"
          >
            Schedule Class
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[740px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="px-5 py-3">Class</th>
              <th className="px-4 py-3">Subject & Teacher</th>
              <th className="px-4 py-3">Date & Time</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {liveClasses.map((lc) => (
              <tr key={lc.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-slate-900">{lc.title}</p>
                  <p className="text-xs font-mono text-slate-500 truncate max-w-[260px]">
                    {lc.meetUrl}
                  </p>
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-700">
                  {lc.subject} · Class {lc.classLevel}
                  <div className="text-slate-500">{lc.teacher}</div>
                </td>
                <td className="px-4 py-3.5 text-xs tabular-nums text-slate-700">
                  {lc.date}
                  <div className="text-slate-500">{lc.time}</div>
                </td>
                <td className="px-4 py-3.5">
                  <select
                    value={lc.status}
                    onChange={(e) =>
                      updateLiveClassStatus(lc.id, e.target.value as LiveClass['status'])
                    }
                    className="text-xs font-semibold border border-slate-200 rounded-md px-2 py-1 bg-white"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Live Now">Live Now</option>
                    <option value="Completed">Completed</option>
                  </select>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => deleteLiveClass(lc.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    aria-label={`Delete ${lc.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ==================== STUDY MATERIAL MANAGEMENT ==================== */
export const MaterialsManager: React.FC = () => {
  const { materials, addMaterial, toggleMaterialPublished, deleteMaterial } = useLMS();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectName>('Mathematics');
  const [classLevel, setClassLevel] = useState(10);
  const [board, setBoard] = useState<BoardType>('CBSE');
  const [chapter, setChapter] = useState('Ch 1: Notes & Worksheet');
  const [pdfFile, setPdfFile] = useState('');

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addMaterial({
      title: title.trim(),
      subject,
      classLevel,
      board,
      chapter: chapter.trim() || 'Chapter Notes',
      fileName: pdfFile || `${subject}_Class${classLevel}_Notes.pdf`,
      fileSize: '1.4 MB',
      pages: 12,
      published: true,
    });
    setTitle('');
    setPdfFile('');
  };

  return (
    <div className="space-y-6 animate-fade">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Study Materials (PDF Handouts)</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Simulated PDF upload workflow for chapter notes and revision worksheets.
        </p>
      </div>

      <form
        onSubmit={handleUpload}
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Material Title *
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Triangles Theorem Proof Sheet"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Chapter</label>
            <input
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as SubjectName)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
            <select
              value={classLevel}
              onChange={(e) => setClassLevel(Number(e.target.value))}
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
              value={board}
              onChange={(e) => setBoard(e.target.value as BoardType)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            >
              <option value="CBSE">CBSE</option>
              <option value="ICSE">ICSE</option>
              <option value="Bihar Board">Bihar Board</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <label className="flex-1 flex items-center gap-2.5 px-4 py-2.5 border border-dashed border-slate-300 rounded-lg bg-slate-50 text-xs text-slate-600 cursor-pointer hover:border-royal-400">
            <FileUp className="w-4 h-4 text-royal-600 shrink-0" />
            <span className="truncate">{pdfFile || 'Select simulated PDF file...'}</span>
            <input
              type="file"
              accept=".pdf"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPdfFile(f.name);
              }}
            />
          </label>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg whitespace-nowrap cursor-pointer"
          >
            Publish Material
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="px-5 py-3">Document Title</th>
              <th className="px-4 py-3">Subject & Class</th>
              <th className="px-4 py-3">Chapter</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {materials.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-slate-900">{m.title}</p>
                  <p className="text-xs font-mono text-slate-500">{m.fileName}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-700">
                  {m.subject} · Class {m.classLevel} ({m.board})
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-600">{m.chapter}</td>
                <td className="px-4 py-3.5">
                  <StatusLabel
                    label={m.published ? 'Published' : 'Draft'}
                    tone={m.published ? 'success' : 'neutral'}
                  />
                </td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleMaterialPublished(m.id)}
                      className="px-2.5 py-1 text-xs font-semibold border border-slate-200 rounded-md hover:bg-slate-100 cursor-pointer"
                    >
                      {m.published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMaterial(m.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      aria-label={`Delete ${m.title}`}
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
    </div>
  );
};

/* ==================== ONLINE TESTS MANAGER ==================== */
export const QuizzesManager: React.FC = () => {
  const { quizzes, addQuiz, deleteQuiz } = useLMS();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectName>('Mathematics');
  const [classLevel, setClassLevel] = useState(10);
  const [durationMinutes, setDurationMinutes] = useState(5);
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);

  const handleAddQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !qText.trim() || !optA.trim() || !optB.trim()) return;
    addQuiz({
      title: title.trim(),
      subject,
      classLevel,
      durationMinutes,
      questions: [
        {
          id: `q-${Date.now()}`,
          question: qText.trim(),
          options: [optA.trim(), optB.trim(), optC.trim() || 'Option C', optD.trim() || 'Option D'],
          correctIndex: correctIdx,
          explanation: 'Verified by teacher in the Demo Quiz Builder.',
        },
      ],
    });
    setTitle('');
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
  };

  return (
    <div className="space-y-6 animate-fade">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Online Tests & MCQ Builder</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Create timed MCQ quizzes published instantly to the Student Portal.
        </p>
      </div>

      <form
        onSubmit={handleAddQuiz}
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Test Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Chapter 2 Polynomials Quick Quiz"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as SubjectName)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
              <input
                type="number"
                min={1}
                max={10}
                value={classLevel}
                onChange={(e) => setClassLevel(Number(e.target.value))}
                className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mins</label>
              <input
                type="number"
                min={1}
                max={60}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            First MCQ Question *
          </label>
          <input
            required
            value={qText}
            onChange={(e) => setQText(e.target.value)}
            placeholder="Enter question statement..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            required
            value={optA}
            onChange={(e) => setOptA(e.target.value)}
            placeholder="Option A *"
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
          <input
            required
            value={optB}
            onChange={(e) => setOptB(e.target.value)}
            placeholder="Option B *"
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
          <input
            value={optC}
            onChange={(e) => setOptC(e.target.value)}
            placeholder="Option C"
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
          <input
            value={optD}
            onChange={(e) => setOptD(e.target.value)}
            placeholder="Option D"
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <label className="font-semibold text-slate-700">Correct Answer:</label>
            <select
              value={correctIdx}
              onChange={(e) => setCorrectIdx(Number(e.target.value))}
              className="px-2.5 py-1.5 border border-slate-300 rounded-md"
            >
              <option value={0}>Option A</option>
              <option value={1}>Option B</option>
              <option value={2}>Option C</option>
              <option value={3}>Option D</option>
            </select>
          </div>
          <button
            type="submit"
            className="px-5 py-2 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
          >
            Create Online Test
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {quizzes.map((quiz) => (
          <div
            key={quiz.id}
            className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs text-royal-700 font-semibold">
                {quiz.subject} · Class {quiz.classLevel}
              </p>
              <h3 className="text-sm font-bold text-slate-900 mt-1">{quiz.title}</h3>
              <p className="text-xs text-slate-500 mt-1.5 font-mono tabular-nums">
                {quiz.questions.length} question{quiz.questions.length === 1 ? '' : 's'} ·{' '}
                {quiz.durationMinutes} min
              </p>
            </div>
            <button
              type="button"
              onClick={() => deleteQuiz(quiz.id)}
              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg shrink-0 cursor-pointer"
              aria-label={`Delete ${quiz.title}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
