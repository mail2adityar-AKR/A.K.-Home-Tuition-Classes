import React, { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import type { BoardType, Course, SubjectName } from '../../types/lms';
import { EmptyState } from '../common/UI';
import { CourseCard } from './CourseCard';

interface CoursesPageProps {
  onViewCourse: (course: Course) => void;
  onEnquireCourse: (course: Course) => void;
}

const SUBJECTS: ('All' | SubjectName)[] = [
  'All',
  'Mathematics',
  'Science',
  'English',
  'Hindi',
  'Social Science',
];

const BOARDS: ('All' | BoardType)[] = ['All', 'CBSE', 'ICSE', 'Bihar Board'];

export const CoursesPage: React.FC<CoursesPageProps> = ({ onViewCourse, onEnquireCourse }) => {
  const { courses } = useLMS();
  const [selectedClass, setSelectedClass] = useState<'All' | number>('All');
  const [selectedBoard, setSelectedBoard] = useState<'All' | BoardType>('All');
  const [selectedSubject, setSelectedSubject] = useState<'All' | SubjectName>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return courses
      .filter((c) => c.published)
      .filter((c) => (selectedClass === 'All' ? true : c.classLevel === selectedClass))
      .filter((c) => (selectedBoard === 'All' ? true : c.board === selectedBoard))
      .filter((c) => (selectedSubject === 'All' ? true : c.subject === selectedSubject))
      .filter((c) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          c.title.toLowerCase().includes(q) ||
          c.subject.toLowerCase().includes(q) ||
          c.board.toLowerCase().includes(q) ||
          `class ${c.classLevel}`.includes(q)
        );
      })
      .sort((a, b) => b.classLevel - a.classLevel);
  }, [courses, selectedClass, selectedBoard, selectedSubject, search]);

  const resetFilters = () => {
    setSelectedClass('All');
    setSelectedBoard('All');
    setSelectedSubject('All');
    setSearch('');
  };

  return (
    <div className="bg-slate-50 min-h-[75vh] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Courses for Class 1 to Class 10
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
            Filter by class, board (CBSE, ICSE, Bihar Board), or subject. Exact tuition fees are
            shared upon enquiry — Contact for Pricing.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="mt-8 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by topic, subject, or class..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-royal-600"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedClass}
                onChange={(e) =>
                  setSelectedClass(e.target.value === 'All' ? 'All' : Number(e.target.value))
                }
                aria-label="Filter by class"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-royal-600"
              >
                <option value="All">All Classes (1–10)</option>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((lvl) => (
                  <option key={lvl} value={lvl}>
                    Class {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
              {BOARDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setSelectedBoard(b)}
                  className={`flex-1 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    selectedBoard === b
                      ? 'bg-white text-royal-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-0.5">
            {SUBJECTS.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSelectedSubject(subj)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSubject === subj
                    ? 'bg-royal-600 text-white border-royal-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
          <p className="tabular-nums">
            Showing <strong className="text-slate-900">{filtered.length}</strong> course
            {filtered.length === 1 ? '' : 's'}
          </p>
          {(selectedClass !== 'All' ||
            selectedBoard !== 'All' ||
            selectedSubject !== 'All' ||
            search.trim()) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-royal-700 font-semibold hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Courses Grid */}
        <div className="mt-5">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="w-5 h-5" />}
              title="No matching courses found"
              description="Try adjusting your class, board, or subject filters to explore available programs."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
                >
                  Show All Courses
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onView={onViewCourse}
                  onEnquire={onEnquireCourse}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
