import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Info,
  MessageCircle,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, CONTACT_INFO } from '../../data/assets';
import { useLMS } from '../../context/LMSContext';

/* ---------- Resilient Image with Zero-Broken-Image Fallback ---------- */
export const BrandImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = '', fallbackLabel }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-royal-50 via-slate-50 to-emerald-50 text-royal-700 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-8 h-8 mb-2 opacity-70" />
        <span className="text-xs font-medium text-slate-600 text-center max-w-[180px]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

/* ---------- Clean Modal ---------- */
export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidth = 'lg', children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${widths[maxWidth]} max-h-[90vh] flex flex-col bg-white rounded-xl border border-slate-200 shadow-2xl animate-modal overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-100">
          <div>
            <h3 id="modal-title" className="text-lg font-semibold text-slate-900 leading-snug">
              {title}
            </h3>
            {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 -mr-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};

/* ---------- Toast Notifications ---------- */
export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useLMS();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const iconMap = {
          success: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />,
          info: <Info className="w-4 h-4 text-royal-600 shrink-0 mt-0.5" />,
          warning: <Clock className="w-4 h-4 text-amber-warm-600 shrink-0 mt-0.5" />,
          error: <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />,
        };
        return (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start gap-3 bg-white border border-slate-200 rounded-lg p-3.5 shadow-lg animate-modal"
          >
            {iconMap[t.type]}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 leading-tight">{t.title}</p>
              {t.description && (
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-slate-700 p-0.5 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

/* ---------- Dashboard Stat Card (Single-elevation, Tabular numerals) ---------- */
export const StatCard: React.FC<{
  label: string;
  value: string | number;
  helper?: string;
  icon: React.ReactNode;
  accent?: 'royal' | 'emerald' | 'orange' | 'slate';
}> = ({ label, value, helper, icon, accent = 'royal' }) => {
  const accentColors = {
    royal: 'text-royal-600 bg-royal-50',
    emerald: 'text-emerald-600 bg-emerald-50',
    orange: 'text-amber-warm-600 bg-amber-warm-50',
    slate: 'text-slate-700 bg-slate-100',
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums mt-1.5 tracking-tight">
          {value}
        </p>
        {helper && <p className="text-xs text-slate-500 mt-1.5">{helper}</p>}
      </div>
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${accentColors[accent]}`}>
        {icon}
      </div>
    </div>
  );
};

/* ---------- Empty State ---------- */
export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="bg-slate-50 border border-slate-200 border-dashed rounded-xl py-12 px-6 text-center flex flex-col items-center">
    <div className="w-11 h-11 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400 mb-3">
      {icon}
    </div>
    <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
    <p className="text-xs text-slate-500 mt-1 max-w-sm leading-relaxed">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

/* ---------- Accessible Unboxed Status Text ---------- */
export const StatusLabel: React.FC<{
  label: string;
  tone: 'success' | 'info' | 'warning' | 'danger' | 'neutral';
}> = ({ label, tone }) => {
  const toneClasses = {
    success: 'text-emerald-700',
    info: 'text-royal-700',
    warning: 'text-amber-warm-700',
    danger: 'text-red-700',
    neutral: 'text-slate-600',
  };
  const iconMap = {
    success: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
    info: <Info className="w-3.5 h-3.5 shrink-0" />,
    warning: <Clock className="w-3.5 h-3.5 shrink-0" />,
    danger: <AlertCircle className="w-3.5 h-3.5 shrink-0" />,
    neutral: <Clock className="w-3.5 h-3.5 shrink-0" />,
  };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${toneClasses[tone]}`}>
      {iconMap[tone]}
      {label}
    </span>
  );
};

/* ---------- Floating WhatsApp Button (Public Pages Only) ---------- */
export const FloatingWhatsAppButton: React.FC = () => (
  <a
    href={buildWhatsAppUrl(
      `Hello ${CONTACT_INFO.brandName}, I would like to enquire about online classes / home tuition.`
    )}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat on WhatsApp"
    className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 text-white text-sm font-semibold shadow-lg hover:bg-emerald-700 active:scale-[0.98] transition-all whitespace-nowrap"
  >
    <MessageCircle className="w-4 h-4 shrink-0" />
    <span className="hidden sm:inline">WhatsApp Enquiry</span>
  </a>
);

/* ---------- Reusable Download Simulated PDF helper ---------- */
export function downloadSampleStudyMaterial(title: string, chapter: string, board: string, classLevel: number, fileName: string) {
  const content = [
    '====================================================',
    `${CONTACT_INFO.brandName} — ${CONTACT_INFO.tagline}`,
    'DEMO STUDY MATERIAL (SAMPLE PREVIEW)',
    '====================================================',
    '',
    `Title   : ${title}`,
    `Class   : Class ${classLevel} (${board})`,
    `Chapter : ${chapter}`,
    `Contact : ${CONTACT_INFO.phonePrimary} | ${CONTACT_INFO.email}`,
    `Center  : ${CONTACT_INFO.location}`,
    '',
    'Note: This is a simulated downloadable file created for',
    'the interactive frontend LMS prototype. In the production',
    'platform, verified teacher PDF handouts are served here.',
    '====================================================',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName.replace(/\.pdf$/i, '_DEMO.txt');
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
