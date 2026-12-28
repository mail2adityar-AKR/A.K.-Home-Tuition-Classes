import {
  SEED_COURSES,
  SEED_ENQUIRIES,
  SEED_LECTURES,
  SEED_LIVE_CLASSES,
  SEED_MATERIALS,
  SEED_QUIZZES,
  SEED_SETTINGS,
  SEED_STUDENTS,
  SEED_SUBJECTS,
  SEED_TEACHER_PROFILE,
} from '../data/seedData';
import type { PersistedLMSState } from '../types/lms';

const STORAGE_KEY = 'ak_home_tuition_lms_demo_v2';
const LEGACY_STORAGE_KEY = 'ak_home_tuition_lms_demo_v1';
const SCHEMA_VERSION = 2;

export function getDefaultLMSState(): PersistedLMSState {
  return {
    version: SCHEMA_VERSION,
    subjects: SEED_SUBJECTS,
    courses: SEED_COURSES,
    lectures: SEED_LECTURES,
    liveClasses: SEED_LIVE_CLASSES,
    materials: SEED_MATERIALS,
    quizzes: SEED_QUIZZES,
    students: SEED_STUDENTS,
    enquiries: SEED_ENQUIRIES,
    settings: SEED_SETTINGS,
    teacherProfile: SEED_TEACHER_PROFILE,
    completedLectureIds: ['lec-1', 'lec-4'],
    completedByStudent: {
      'stu-1': ['lec-1', 'lec-4'],
    },
    quizAttempts: [
      {
        id: 'att-seed-1',
        studentId: 'stu-1',
        quizId: 'quiz-eng-10',
        quizTitle: 'Class 10 English Grammar Rapid Test',
        score: 3,
        total: 3,
        percentage: 100,
        submittedAt: '2026-12-24 18:10',
        answers: { eq1: 1, eq2: 0, eq3: 1 },
      },
    ],
    activeStudentId: 'stu-1',
    currentUser: null,
  };
}

function normalizeState(raw: Partial<PersistedLMSState>): PersistedLMSState {
  const defaults = getDefaultLMSState();
  const students = Array.isArray(raw.students) && raw.students.length > 0 ? raw.students : defaults.students;
  const activeStudentId =
    raw.activeStudentId && students.some((s) => s.id === raw.activeStudentId)
      ? raw.activeStudentId
      : students[0].id;

  const legacyCompleted = Array.isArray(raw.completedLectureIds)
    ? raw.completedLectureIds
    : defaults.completedLectureIds;

  const completedByStudent: Record<string, string[]> =
    raw.completedByStudent && typeof raw.completedByStudent === 'object'
      ? raw.completedByStudent
      : { [activeStudentId]: legacyCompleted };

  const quizAttempts = Array.isArray(raw.quizAttempts)
    ? raw.quizAttempts.map((a) => ({ ...a, studentId: a.studentId || activeStudentId }))
    : defaults.quizAttempts;

  return {
    version: SCHEMA_VERSION,
    subjects: Array.isArray(raw.subjects) && raw.subjects.length > 0 ? raw.subjects : defaults.subjects,
    courses: Array.isArray(raw.courses) ? raw.courses : defaults.courses,
    lectures: Array.isArray(raw.lectures) ? raw.lectures : defaults.lectures,
    liveClasses: Array.isArray(raw.liveClasses) ? raw.liveClasses : defaults.liveClasses,
    materials: Array.isArray(raw.materials) ? raw.materials : defaults.materials,
    quizzes: Array.isArray(raw.quizzes) ? raw.quizzes : defaults.quizzes,
    students,
    enquiries: Array.isArray(raw.enquiries) ? raw.enquiries : defaults.enquiries,
    settings: { ...defaults.settings, ...(raw.settings ?? {}) },
    teacherProfile: { ...defaults.teacherProfile, ...(raw.teacherProfile ?? {}) },
    completedLectureIds: completedByStudent[activeStudentId] ?? [],
    completedByStudent,
    quizAttempts,
    activeStudentId,
    currentUser: raw.currentUser ?? null,
  };
}

export const lmsRepository = {
  load(): PersistedLMSState {
    try {
      const rawV2 = window.localStorage.getItem(STORAGE_KEY);
      if (rawV2) {
        return normalizeState(JSON.parse(rawV2) as Partial<PersistedLMSState>);
      }
      const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (rawV1) {
        const migrated = normalizeState(JSON.parse(rawV1) as Partial<PersistedLMSState>);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
        return migrated;
      }
      return getDefaultLMSState();
    } catch {
      return getDefaultLMSState();
    }
  },

  save(state: PersistedLMSState): boolean {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  },

  reset(): PersistedLMSState {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    return getDefaultLMSState();
  },
};

/* ---------- Video Source Parsing & Validation ---------- */
export type ParsedVideoSource =
  | { kind: 'direct'; src: string }
  | { kind: 'youtube'; embedUrl: string; originalUrl: string }
  | { kind: 'vimeo'; embedUrl: string; originalUrl: string }
  | { kind: 'demo-notes'; originalUrl: string }
  | { kind: 'invalid'; originalUrl: string; reason: string };

export function parseVideoSource(rawUrl: string): ParsedVideoSource {
  const url = rawUrl.trim();
  if (!url) {
    return { kind: 'invalid', originalUrl: rawUrl, reason: 'No video URL was provided.' };
  }

  // Explicitly labeled simulated lesson preview (no video file hosted)
  if (url.startsWith('demo://')) {
    return { kind: 'demo-notes', originalUrl: url };
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return {
      kind: 'invalid',
      originalUrl: url,
      reason: 'The URL format is invalid. Use a full https:// link to an MP4/WebM file, YouTube, or Vimeo.',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      kind: 'invalid',
      originalUrl: url,
      reason: 'Only http:// or https:// video URLs are supported for playback.',
    };
  }

  // YouTube parsing
  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  if (host === 'youtube.com' || host === 'm.youtube.com') {
    const v = parsed.searchParams.get('v');
    if (v && /^[\w-]{6,20}$/.test(v)) {
      return {
        kind: 'youtube',
        embedUrl: `https://www.youtube.com/embed/${v}?rel=0`,
        originalUrl: url,
      };
    }
    const embedMatch = parsed.pathname.match(/^\/(embed|shorts)\/([\w-]{6,20})/);
    if (embedMatch) {
      return {
        kind: 'youtube',
        embedUrl: `https://www.youtube.com/embed/${embedMatch[2]}?rel=0`,
        originalUrl: url,
      };
    }
    return {
      kind: 'invalid',
      originalUrl: url,
      reason: 'Could not extract a valid YouTube video ID from this URL.',
    };
  }

  if (host === 'youtu.be') {
    const id = parsed.pathname.replace('/', '').trim();
    if (/^[\w-]{6,20}$/.test(id)) {
      return {
        kind: 'youtube',
        embedUrl: `https://www.youtube.com/embed/${id}?rel=0`,
        originalUrl: url,
      };
    }
    return {
      kind: 'invalid',
      originalUrl: url,
      reason: 'Could not extract a valid YouTube video ID from this short link.',
    };
  }

  // Vimeo parsing
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const m = parsed.pathname.match(/(\d{6,15})/);
    if (m) {
      return {
        kind: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${m[1]}`,
        originalUrl: url,
      };
    }
    return {
      kind: 'invalid',
      originalUrl: url,
      reason: 'Could not extract a valid Vimeo video ID from this URL.',
    };
  }

  // Direct HTML5 media files
  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(parsed.pathname + parsed.search)) {
    return { kind: 'direct', src: url };
  }

  return {
    kind: 'invalid',
    originalUrl: url,
    reason:
      'Unsupported video link. Please use a direct .mp4/.webm/.ogg URL, a YouTube link, a Vimeo link, or demo://notes for lesson preview mode.',
  };
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

export function isValidHttpUrl(url: string): boolean {
  try {
    const u = new URL(url.trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}
