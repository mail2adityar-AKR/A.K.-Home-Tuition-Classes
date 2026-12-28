import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Lock,
  RotateCcw,
} from 'lucide-react';
import { parseVideoSource } from '../../services/lmsRepository';
import type { Lecture } from '../../types/lms';
import { BrandImage } from '../common/UI';

interface DemoVideoPlayerProps {
  lecture: Lecture;
  isLocked: boolean;
  completed: boolean;
  onToggleComplete: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  onRequestEnroll: () => void;
}

export const DemoVideoPlayer: React.FC<DemoVideoPlayerProps> = ({
  lecture,
  isLocked,
  completed,
  onToggleComplete,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  onRequestEnroll,
}) => {
  const [mediaError, setMediaError] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    setMediaError(false);
    setSlideIdx(0);
  }, [lecture.id, lecture.videoUrl]);

  const parsed = useMemo(() => parseVideoSource(lecture.videoUrl), [lecture.videoUrl]);

  const renderStage = () => {
    if (isLocked) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 bg-slate-900 text-white">
          <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mb-3">
            <Lock className="w-5 h-5 text-amber-warm-400" />
          </div>
          <h3 className="text-lg font-bold">Lesson Locked — Course Not Assigned</h3>
          <p className="text-xs text-slate-300 mt-1.5 max-w-md leading-relaxed">
            This lecture belongs to a course not currently assigned to the active student account.
            Assign the course in Admin Demo (Manage Students) or enquire to unlock.
          </p>
          <button
            type="button"
            onClick={onRequestEnroll}
            className="mt-4 px-5 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg transition-colors cursor-pointer"
          >
            Enquire to Unlock Batch
          </button>
        </div>
      );
    }

    if (parsed.kind === 'invalid') {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 bg-slate-950 text-white">
          <AlertTriangle className="w-9 h-9 text-amber-warm-400 mb-3" />
          <h3 className="text-base sm:text-lg font-bold">Video Cannot Be Loaded</h3>
          <p className="text-xs text-slate-300 mt-1.5 max-w-md leading-relaxed">{parsed.reason}</p>
          {parsed.originalUrl && (
            <p className="mt-3 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded text-[11px] font-mono text-slate-400 max-w-full truncate">
              {parsed.originalUrl}
            </p>
          )}
        </div>
      );
    }

    if (parsed.kind === 'direct') {
      if (mediaError) {
        return (
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 bg-slate-950 text-white">
            <AlertTriangle className="w-9 h-9 text-red-400 mb-3" />
            <h3 className="text-base sm:text-lg font-bold">Unable to Play Video File</h3>
            <p className="text-xs text-slate-300 mt-1.5 max-w-md leading-relaxed">
              Your browser could not load or decode this video URL. The server may be unreachable,
              blocked by CORS, or the file format is unsupported.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMediaError(false);
                  setRetryToken((n) => n + 1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-royal-600 hover:bg-royal-700 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry Video
              </button>
              <a
                href={parsed.src}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 rounded-lg"
              >
                Open Link Directly
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        );
      }

      return (
        <video
          key={`${lecture.id}-${retryToken}`}
          src={parsed.src}
          poster={lecture.thumbnail}
          controls
          playsInline
          preload="metadata"
          onError={() => setMediaError(true)}
          className="w-full h-full object-contain bg-black"
        />
      );
    }

    if (parsed.kind === 'youtube' || parsed.kind === 'vimeo') {
      return (
        <iframe
          key={`${lecture.id}-${retryToken}`}
          src={parsed.embedUrl}
          title={lecture.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0 bg-black"
        />
      );
    }

    // Honest Demo Notes / Lesson Slide Preview (No fake streaming timer!)
    const totalSlides = Math.max(1, lecture.keyPoints.length);
    const activePoint = lecture.keyPoints[slideIdx] || lecture.description;

    return (
      <div className="relative w-full h-full bg-slate-900">
        <BrandImage
          src={lecture.thumbnail}
          alt={lecture.title}
          className="w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/75 to-slate-950/60 flex flex-col justify-between p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-warm-300">
              <BookOpen className="w-3.5 h-3.5" />
              Lesson Slide Preview · Video Hosting Not Connected
            </span>
            <span className="font-mono text-slate-300 tabular-nums">
              Planned Duration: {lecture.duration}
            </span>
          </div>

          <div className="max-w-xl mx-auto w-full text-center space-y-3 my-auto">
            <p className="text-[11px] font-medium text-slate-300">
              Key Concept {slideIdx + 1} of {totalSlides}
            </p>
            <h3 className="text-lg sm:text-2xl font-bold text-white leading-snug">
              {lecture.title}
            </h3>
            <div className="bg-slate-900/85 border border-slate-700 rounded-xl px-5 py-3.5 text-xs sm:text-sm text-emerald-100 leading-relaxed">
              {activePoint}
            </div>
            <p className="text-[11px] text-slate-400">
              Paste a direct MP4, YouTube, or Vimeo URL in Admin/Teacher → Video Lectures for real
              video playback.
            </p>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={slideIdx === 0}
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev Slide
            </button>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalSlides }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`View key concept ${idx + 1}`}
                  onClick={() => setSlideIdx(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? 'w-6 bg-royal-400' : 'w-2 bg-slate-600 hover:bg-slate-500'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              disabled={slideIdx >= totalSlides - 1}
              onClick={() => setSlideIdx((i) => Math.min(totalSlides - 1, i + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next Slide
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="relative aspect-video bg-slate-900 overflow-hidden">{renderStage()}</div>

      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
              {lecture.chapterTitle} · {lecture.teacher} ·{' '}
              <span className="font-mono tabular-nums">{lecture.duration}</span>
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">{lecture.title}</h2>
          </div>

          {!isLocked && (
            <button
              type="button"
              onClick={onToggleComplete}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                completed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {completed ? 'Completed' : 'Mark as Completed'}
            </button>
          )}
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">{lecture.description}</p>

        {lecture.keyPoints.length > 0 && (
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4">
            <p className="text-xs font-semibold text-slate-900 mb-2">Lesson Key Points</p>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {lecture.keyPoints.map((kp) => (
                <li key={kp} className="flex items-start gap-2">
                  <span className="text-royal-600 font-bold">·</span>
                  <span>{kp}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={onPrev}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous Lecture
          </button>
          <button
            type="button"
            disabled={!hasNext}
            onClick={onNext}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-royal-600 text-white hover:bg-royal-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Next Lecture
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
