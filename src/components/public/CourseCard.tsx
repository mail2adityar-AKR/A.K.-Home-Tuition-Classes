import React from 'react';
import type { Course } from '../../types/lms';
import { BrandImage } from '../common/UI';

interface CourseCardProps {
  course: Course;
  onView: (course: Course) => void;
  onEnquire: (course: Course) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, onView, onEnquire }) => {
  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-royal-300 transition-colors">
      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 relative">
        <BrandImage
          src={course.thumbnail}
          alt={`${course.title} — ${course.subject}`}
          fallbackLabel={`${course.subject} · Class ${course.classLevel}`}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="p-5 flex-1 flex flex-col">
        {/* Clean unboxed metadata row */}
        <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5 flex-wrap">
          <span className="text-royal-700 font-semibold">Class {course.classLevel}</span>
          <span aria-hidden="true">·</span>
          <span>{course.board}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{course.lessonsCount} lessons</span>
        </p>

        <h3 className="text-base font-bold text-slate-900 mt-2 leading-snug line-clamp-2">
          {course.title}
        </h3>

        <p className="text-sm text-slate-600 mt-2 leading-relaxed line-clamp-2 flex-1">
          {course.description}
        </p>

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-emerald-700">Contact for Pricing</span>
          <span className="text-xs text-slate-500 truncate max-w-[140px]">{course.subject}</span>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onView(course)}
            className="px-3 py-2 text-xs font-semibold text-royal-700 bg-royal-50 hover:bg-royal-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            View Course
          </button>
          <button
            type="button"
            onClick={() => onEnquire(course)}
            className="px-3 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Enquire Now
          </button>
        </div>
      </div>
    </article>
  );
};
