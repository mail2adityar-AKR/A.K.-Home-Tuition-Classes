import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Lecture } from '../../types/lms';
import { BrandImage } from '../common/UI';

interface DemoVideoPlayerProps {
  lecture: Lecture;
  completed: boolean;
  onToggleComplete: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  onRequestEnroll: () => void;
}

function parseDurationSeconds(dur: string): number {
  const parts = dur.split(':').map(Number);
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 1200;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const DemoVideoPlayer: React.FC<DemoVideoPlayerProps> = ({
  lecture,
  completed,
  onToggleComplete,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
  onRequestEnroll,
}) => {
  const totalSeconds = parseDurationSeconds(lecture.duration);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState<1 | 1.25 | 1.5 | 2>(1);

  useEffect(() => {
    setPlaying(false);
    setElapsed(0);
  }, [lecture.id]);

  useEffect(() => {
    if (!playing || lecture.locked) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + speed >= totalSeconds) {
          setPlaying(false);
          return totalSeconds;
        }
        return prev + speed;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, lecture.locked, totalSeconds, speed]);

  const progressPct = totalSeconds > 0 ? Math.min(100, (elapsed / totalSeconds) * 100) : 0;
  const isDirectVideoUrl =
    /^https?:\/\/.+\.(mp4|webm|ogg)(\?.*)?$/i.test(lecture.videoUrl.trim());

  const activePointIdx =
    lecture.keyPoints.length > 0
      ? Math.min(
          lecture.keyPoints.length - 1,
          Math.floor((progressPct / 100) * lecture.keyPoints.length)
        )
      : 0;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Player Canvas */}
      <div className="relative aspect-video bg-slate-900 overflow-hidden">
        {lecture.locked ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 bg-slate-900 text-white">
            <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mb-3">
              <Lock className="w-5 h-5 text-amber-warm-400" />
            </div>
            <h3 className="text-lg font-bold">Lesson Locked — Course Not Enrolled</h3>
            <p className="text-xs text-slate-300 mt-1.5 max-w-md leading-relaxed">
              This recorded lecture belongs to an additional subject batch. Contact A.K. Home
              Tuition Classes to unlock full access.
            </p>
            <button
              type="button"
              onClick={onRequestEnroll}
              className="mt-4 px-5 py-2 text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg transition-colors cursor-pointer"
            >
              Enquire to Unlock Batch
            </button>
          </div>
        ) : isDirectVideoUrl ? (
          <video
            src={lecture.videoUrl}
            poster={lecture.thumbnail}
            controls
            className="w-full h-full object-contain bg-black"
          />
        ) : (
          <>
            <BrandImage
              src={lecture.thumbnail}
              alt={lecture.title}
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/55 to-slate-950/40 flex flex-col justify-between p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-medium text-amber-warm-300">
                    Sample Demo Media Player · Simulated Recorded Playback
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">{lecture.chapterTitle}</p>
                </div>
                <span className="text-xs font-mono text-slate-200 tabular-nums">
                  {formatSeconds(elapsed)} / {lecture.duration}
                </span>
              </div>

              {/* Dynamic Chalkboard / Slide Preview */}
              <div className="max-w-xl mx-auto w-full text-center">
                <p className="text-lg sm:text-2xl font-bold text-white leading-snug">
                  {lecture.title}
                </p>
                {lecture.keyPoints[activePointIdx] && (
                  <p className="mt-3 text-xs sm:text-sm text-emerald-200 bg-slate-900/70 border border-slate-700/80 rounded-lg px-4 py-2.5 inline-block">
                    Key Topic: {lecture.keyPoints[activePointIdx]}
                  </p>
                )}
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? 'Pause lecture' : 'Play lecture'}
                    className="w-14 h-14 rounded-full bg-royal-600 hover:bg-royal-500 text-white inline-flex items-center justify-center shadow-xl transition-transform active:scale-95 cursor-pointer"
                  >
                    {playing ? (
                      <Pause className="w-6 h-6" />
                    ) : (
                      <Play className="w-6 h-6 ml-0.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Bottom Controls */}
              <div className="space-y-2.5">
                <input
                  type="range"
                  min={0}
                  max={totalSeconds}
                  value={elapsed}
                  aria-label="Seek lecture timeline"
                  onChange={(e) => setElapsed(Number(e.target.value))}
                  className="w-full h-1.5 accent-royal-500 cursor-pointer"
                />
                <div className="flex items-center justify-between gap-3 text-xs text-slate-200">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      className="hover:text-white cursor-pointer flex items-center gap-1"
                    >
                      {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{playing ? 'Pause' : 'Play'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setElapsed(0);
                        setPlaying(false);
                      }}
                      className="hover:text-white cursor-pointer"
                      aria-label="Restart lecture"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      className="hover:text-white cursor-pointer"
                      aria-label={muted ? 'Unmute' : 'Mute'}
                    >
                      {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Speed</span>
                    <button
                      type="button"
                      onClick={() =>
                        setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : s === 1.5 ? 2 : 1))
                      }
                      className="font-mono px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                    >
                      {speed}x
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Metadata & Action Bar */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {lecture.chapterTitle} · Taught by {lecture.teacher} ·{' '}
              <span className="font-mono tabular-nums">{lecture.duration}</span>
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">{lecture.title}</h2>
          </div>

          {!lecture.locked && (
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
            <p className="text-xs font-semibold text-slate-900 mb-2">What’s Covered in This Lecture</p>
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

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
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
