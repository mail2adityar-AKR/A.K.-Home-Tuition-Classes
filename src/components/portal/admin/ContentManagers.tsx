import React, { useState } from 'react';
import { Edit2, FileUp, Plus, Trash2, UploadCloud } from 'lucide-react';
import { useLMS } from '../../../context/LMSContext';
import { getSubjectThumbnail } from '../../../data/assets';
import { isValidHttpUrl, parseVideoSource } from '../../../services/lmsRepository';
import type { BoardType, Lecture, LiveClass, Quiz, QuizQuestion, StudyMaterial } from '../../../types/lms';
import { BrandImage, EmptyState, Modal, StatusLabel } from '../../common/UI';

/* ==================== VIDEO LECTURE MANAGEMENT ==================== */
export const VideosManager: React.FC = () => {
  const { courses, lectures, addLecture, updateLecture, toggleLecturePublished, deleteLecture } =
    useLMS();

  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState(courses[0]?.id || '');
  const [chapterTitle, setChapterTitle] = useState(
    courses[0]?.chapters[0]?.title || 'Ch 1: Core Concepts'
  );
  const [videoUrl, setVideoUrl] = useState('demo://lesson-notes');
  const [duration, setDuration] = useState('25:00');
  const [description, setDescription] = useState('');
  const [simulatedFile, setSimulatedFile] = useState('');

  // Edit modal state
  const [editing, setEditing] = useState<Lecture | null>(null);
  const [editForm, setEditForm] = useState({
    title: '',
    courseId: '',
    chapterTitle: '',
    videoUrl: '',
    duration: '',
    description: '',
  });

  const selectedCourse = courses.find((c) => c.id === courseId) || courses[0];
  const previewThumb = selectedCourse ? selectedCourse.thumbnail : getSubjectThumbnail('Mathematics');
  const urlCheck = parseVideoSource(videoUrl);

  const handleCourseChange = (newId: string) => {
    setCourseId(newId);
    const target = courses.find((c) => c.id === newId);
    if (target?.chapters[0]) {
      setChapterTitle(target.chapters[0].title);
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !selectedCourse) return;
    addLecture({
      courseId: selectedCourse.id,
      chapterId:
        selectedCourse.chapters.find((ch) => ch.title === chapterTitle)?.id || `ch-${Date.now()}`,
      chapterTitle: chapterTitle.trim() || 'General Chapter',
      title: title.trim(),
      duration: duration.trim() || '20:00',
      videoUrl: videoUrl.trim() || 'demo://lesson-notes',
      thumbnail: previewThumb,
      teacher: selectedCourse.teacher,
      description:
        description.trim() ||
        `Recorded lesson for ${selectedCourse.title}. Uploaded via Interactive Demo Content Manager.`,
      keyPoints: ['Core concept explanation & examples', 'Exam practice tips & summary'],
      published: true,
    });
    setTitle('');
    setDescription('');
    setSimulatedFile('');
  };

  const openEdit = (lec: Lecture) => {
    setEditing(lec);
    setEditForm({
      title: lec.title,
      courseId: lec.courseId,
      chapterTitle: lec.chapterTitle,
      videoUrl: lec.videoUrl,
      duration: lec.duration,
      description: lec.description,
    });
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editForm.title.trim()) return;
    const targetCourse = courses.find((c) => c.id === editForm.courseId);
    updateLecture(editing.id, {
      title: editForm.title.trim(),
      courseId: editForm.courseId,
      chapterTitle: editForm.chapterTitle.trim(),
      videoUrl: editForm.videoUrl.trim(),
      duration: editForm.duration.trim(),
      description: editForm.description.trim(),
      thumbnail: targetCourse?.thumbnail || editing.thumbnail,
      teacher: targetCourse?.teacher || editing.teacher,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6 animate-fade">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Video Lecture Management</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Supports direct <span className="font-mono">.mp4/.webm</span> URLs, YouTube/Vimeo links,
          or <span className="font-mono">demo://lesson-notes</span> preview slides. File upload is
          simulated (no cloud video hosting connected).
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
                onChange={(e) => handleCourseChange(e.target.value)}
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
                list="chapter-options"
                value={chapterTitle}
                onChange={(e) => setChapterTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <datalist id="chapter-options">
                {selectedCourse?.chapters.map((ch) => (
                  <option key={ch.id} value={ch.title} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Video URL</label>
              <input
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://...mp4 or YouTube URL"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
              {urlCheck.kind === 'invalid' && (
                <p className="text-[11px] text-amber-warm-700 mt-1">{urlCheck.reason}</p>
              )}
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

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Lesson Summary (Optional)
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description shown under the video player..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-4 bg-slate-50 hover:border-royal-300 transition-colors cursor-pointer">
            <UploadCloud className="w-5 h-5 text-royal-600 mb-1" />
            <span className="text-xs font-semibold text-slate-700">
              {simulatedFile || 'Click to simulate video upload (.mp4)'}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5">
              Simulated Demo Feature — file stays on your computer and is not uploaded to a server
            </span>
            <input
              type="file"
              accept="video/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setSimulatedFile(`Simulated selection: ${f.name}`);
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
            <p className="text-[11px] text-slate-500 mt-2">
              Source detected:{' '}
              <strong className="text-slate-700">
                {urlCheck.kind === 'direct'
                  ? 'Direct Video File'
                  : urlCheck.kind === 'youtube'
                  ? 'YouTube Embed'
                  : urlCheck.kind === 'vimeo'
                  ? 'Vimeo Embed'
                  : urlCheck.kind === 'demo-notes'
                  ? 'Lesson Slide Preview (Simulated)'
                  : 'Invalid / Unsupported URL'}
              </strong>
            </p>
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
        <table className="w-full text-left border-collapse min-w-[740px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="px-5 py-3">Lecture Title</th>
              <th className="px-4 py-3">Chapter & Source</th>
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
                <td className="px-4 py-3.5 text-xs text-slate-600">
                  <div>{lec.chapterTitle}</div>
                  <div className="font-mono text-[11px] text-slate-400 truncate max-w-[230px]">
                    {lec.videoUrl}
                  </div>
                </td>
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
                      onClick={() => openEdit(lec)}
                      aria-label={`Edit ${lec.title}`}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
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

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Lecture"
        subtitle="Update lecture details or attach a valid video URL."
        maxWidth="lg"
      >
        <form onSubmit={saveEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Lecture Title *</label>
            <input
              required
              value={editForm.title}
              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course</label>
              <select
                value={editForm.courseId}
                onChange={(e) => setEditForm({ ...editForm, courseId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Chapter</label>
              <input
                value={editForm.chapterTitle}
                onChange={(e) => setEditForm({ ...editForm, chapterTitle: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Video URL</label>
              <input
                value={editForm.videoUrl}
                onChange={(e) => setEditForm({ ...editForm, videoUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration</label>
              <input
                value={editForm.duration}
                onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
            >
              Save Lecture
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ==================== LIVE CLASS SCHEDULING ==================== */
export const LiveClassesManager: React.FC = () => {
  const { subjects, liveClasses, addLiveClass, updateLiveClass, updateLiveClassStatus, deleteLiveClass } =
    useLMS();
  const [form, setForm] = useState({
    title: '',
    subject: subjects[0]?.name || 'Mathematics',
    classLevel: 10,
    board: 'CBSE' as BoardType,
    teacher: 'A.K. Sir',
    date: '2026-12-30',
    time: '05:00 PM – 06:00 PM',
    meetUrl: 'https://meet.google.com/demo-ak-session',
  });
  const [urlError, setUrlError] = useState('');
  const [editing, setEditing] = useState<LiveClass | null>(null);

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (!isValidHttpUrl(form.meetUrl)) {
      setUrlError('Please enter a valid https:// meeting URL.');
      return;
    }
    setUrlError('');
    if (editing) {
      updateLiveClass(editing.id, form);
      setEditing(null);
    } else {
      addLiveClass({ ...form, status: 'Scheduled' });
    }
    setForm((prev) => ({ ...prev, title: '' }));
  };

  return (
    <div className="space-y-6 animate-fade">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Live Class Scheduling</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Schedule classes with external Google Meet links. Live video conferencing runs outside
          this demo app.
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
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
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
              Google Meet URL (External Meeting Link)
            </label>
            <input
              value={form.meetUrl}
              onChange={(e) => {
                setForm({ ...form, meetUrl: e.target.value });
                setUrlError('');
              }}
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
            />
            {urlError && <p className="text-[11px] text-red-600 mt-1">{urlError}</p>}
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm((prev) => ({ ...prev, title: '' }));
                }}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="flex-1 sm:flex-none px-5 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg whitespace-nowrap cursor-pointer"
            >
              {editing ? 'Update Class' : 'Schedule Class'}
            </button>
          </div>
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
                    aria-label={`Change status for ${lc.title}`}
                    className="text-xs font-semibold border border-slate-200 rounded-md px-2 py-1 bg-white"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Live Now">Live Now</option>
                    <option value="Completed">Completed</option>
                  </select>
                </td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(lc);
                        setForm({
                          title: lc.title,
                          subject: lc.subject,
                          classLevel: lc.classLevel,
                          board: lc.board,
                          teacher: lc.teacher,
                          date: lc.date,
                          time: lc.time,
                          meetUrl: lc.meetUrl,
                        });
                      }}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                      aria-label={`Edit ${lc.title}`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteLiveClass(lc.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      aria-label={`Delete ${lc.title}`}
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

/* ==================== STUDY MATERIAL MANAGEMENT ==================== */
export const MaterialsManager: React.FC = () => {
  const { subjects, materials, addMaterial, updateMaterial, toggleMaterialPublished, deleteMaterial } =
    useLMS();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(subjects[0]?.name || 'Mathematics');
  const [classLevel, setClassLevel] = useState(10);
  const [board, setBoard] = useState<BoardType>('CBSE');
  const [chapter, setChapter] = useState('Ch 1: Notes & Worksheet');
  const [pdfFile, setPdfFile] = useState('');
  const [editing, setEditing] = useState<StudyMaterial | null>(null);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editing) {
      updateMaterial(editing.id, {
        title: title.trim(),
        subject,
        classLevel,
        board,
        chapter: chapter.trim(),
        fileName: pdfFile || editing.fileName,
      });
      setEditing(null);
    } else {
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
    }
    setTitle('');
    setPdfFile('');
  };

  return (
    <div className="space-y-6 animate-fade">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Study Materials (Simulated Uploads)</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Simulated PDF handout workflow — files are not uploaded to remote cloud storage in this
          demo.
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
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
            <span className="truncate">{pdfFile || 'Select simulated PDF file (local only)...'}</span>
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
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setTitle('');
              }}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg whitespace-nowrap cursor-pointer"
          >
            {editing ? 'Update Material' : 'Publish Material'}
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
                      onClick={() => {
                        setEditing(m);
                        setTitle(m.title);
                        setSubject(m.subject);
                        setClassLevel(m.classLevel);
                        setBoard(m.board);
                        setChapter(m.chapter);
                        setPdfFile(m.fileName);
                      }}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                      aria-label={`Edit ${m.title}`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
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

/* ==================== ONLINE TESTS MANAGER (MULTI-QUESTION) ==================== */
export const QuizzesManager: React.FC = () => {
  const { subjects, quizzes, addQuiz, updateQuiz, deleteQuiz } = useLMS();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(subjects[0]?.name || 'Mathematics');
  const [classLevel, setClassLevel] = useState(10);
  const [durationMinutes, setDurationMinutes] = useState(5);
  const [draftQuestions, setDraftQuestions] = useState<QuizQuestion[]>([]);
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [explanation, setExplanation] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);
  const [editing, setEditing] = useState<Quiz | null>(null);

  const appendQuestion = () => {
    if (!qText.trim() || !optA.trim() || !optB.trim()) return;
    const item: QuizQuestion = {
      id: `q-${Date.now()}-${draftQuestions.length}`,
      question: qText.trim(),
      options: [optA.trim(), optB.trim(), optC.trim() || 'Option C', optD.trim() || 'Option D'],
      correctIndex: correctIdx,
      explanation: explanation.trim() || 'Review the textbook definition for this concept.',
    };
    setDraftQuestions((prev) => [...prev, item]);
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setExplanation('');
    setCorrectIdx(0);
  };

  const handleSaveQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const finalQuestions = [...draftQuestions];
    if (qText.trim() && optA.trim() && optB.trim()) {
      finalQuestions.push({
        id: `q-${Date.now()}-final`,
        question: qText.trim(),
        options: [optA.trim(), optB.trim(), optC.trim() || 'Option C', optD.trim() || 'Option D'],
        correctIndex: correctIdx,
        explanation: explanation.trim() || 'Review the textbook definition for this concept.',
      });
    }
    if (finalQuestions.length === 0) return;

    if (editing) {
      updateQuiz(editing.id, {
        title: title.trim(),
        subject,
        classLevel,
        durationMinutes: Math.max(1, durationMinutes),
        questions: finalQuestions,
      });
      setEditing(null);
    } else {
      addQuiz({
        title: title.trim(),
        subject,
        classLevel,
        durationMinutes: Math.max(1, durationMinutes),
        questions: finalQuestions,
      });
    }
    setTitle('');
    setDraftQuestions([]);
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setExplanation('');
  };

  const openEditQuiz = (quiz: Quiz) => {
    setEditing(quiz);
    setTitle(quiz.title);
    setSubject(quiz.subject);
    setClassLevel(quiz.classLevel);
    setDurationMinutes(quiz.durationMinutes);
    setDraftQuestions(quiz.questions);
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
          Add multiple questions per quiz. Published tests appear immediately in Student Portal.
        </p>
      </div>

      <form
        onSubmit={handleSaveQuiz}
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
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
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

        {draftQuestions.length > 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
            <p className="text-xs font-semibold text-slate-700">
              Added Questions ({draftQuestions.length})
            </p>
            <ul className="space-y-1.5 max-h-36 overflow-y-auto">
              {draftQuestions.map((dq, idx) => (
                <li
                  key={dq.id}
                  className="flex items-center justify-between gap-2 text-xs bg-white border border-slate-200 rounded px-3 py-1.5"
                >
                  <span className="truncate">
                    <strong className="font-mono text-royal-600 mr-1.5">Q{idx + 1}.</strong>
                    {dq.question}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftQuestions((prev) => prev.filter((item) => item.id !== dq.id))
                    }
                    className="text-red-500 hover:underline shrink-0 cursor-pointer"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 space-y-3">
          <p className="text-xs font-semibold text-slate-700">Add Question to Test</p>
          <input
            value={qText}
            onChange={(e) => setQText(e.target.value)}
            placeholder="Enter MCQ question statement..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              value={optA}
              onChange={(e) => setOptA(e.target.value)}
              placeholder="Option A"
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
            <input
              value={optB}
              onChange={(e) => setOptB(e.target.value)}
              placeholder="Option B"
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
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Answer explanation (shown after submit)..."
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
            <select
              value={correctIdx}
              onChange={(e) => setCorrectIdx(Number(e.target.value))}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
            >
              <option value={0}>Correct: A</option>
              <option value={1}>Correct: B</option>
              <option value={2}>Correct: C</option>
              <option value={3}>Correct: D</option>
            </select>
            <button
              type="button"
              onClick={appendQuestion}
              className="px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg whitespace-nowrap cursor-pointer"
            >
              + Add Question
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setTitle('');
                setDraftQuestions([]);
              }}
              className="px-4 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            disabled={!title.trim() || (draftQuestions.length === 0 && (!qText.trim() || !optA.trim() || !optB.trim()))}
            className="px-5 py-2 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg disabled:opacity-40 cursor-pointer"
          >
            {editing ? 'Update Test' : 'Publish Online Test'}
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
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => openEditQuiz(quiz)}
                aria-label={`Edit ${quiz.title}`}
                className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => deleteQuiz(quiz.id)}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                aria-label={`Delete ${quiz.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
