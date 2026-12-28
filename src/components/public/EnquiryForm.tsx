import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { useLMS } from '../../context/LMSContext';
import { isValidPhone } from '../../services/lmsRepository';
import type { BoardType } from '../../types/lms';

interface EnquiryFormProps {
  defaultClass?: number;
  defaultBoard?: BoardType;
  defaultMessage?: string;
  onSubmitted?: () => void;
  compact?: boolean;
}

export const EnquiryForm: React.FC<EnquiryFormProps> = ({
  defaultClass = 10,
  defaultBoard = 'CBSE',
  defaultMessage = '',
  onSubmitted,
  compact = false,
}) => {
  const { addEnquiry } = useLMS();
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [classLevel, setClassLevel] = useState<number>(defaultClass);
  const [board, setBoard] = useState<BoardType>(defaultBoard);
  const [preferredMode, setPreferredMode] = useState<'Online Classes' | 'Home Tuition (Patna)' | 'Both'>(
    'Online Classes'
  );
  const [message, setMessage] = useState(defaultMessage);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !parentName.trim() || !phone.trim()) {
      setError('Please enter student name, parent name, and phone number.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid 10-digit phone number (e.g., +91 98350 11201).');
      return;
    }
    setError('');
    addEnquiry({
      studentName: studentName.trim(),
      parentName: parentName.trim(),
      phone: phone.trim(),
      classLevel,
      board,
      preferredMode,
      message: message.trim() || `Enquiry for Class ${classLevel} (${board}) — ${preferredMode}.`,
    });
    setSubmitted(true);
    setStudentName('');
    setParentName('');
    setPhone('');
    setMessage('');
    onSubmitted?.();
  };

  if (submitted && !compact) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
        <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
        <h4 className="text-base font-bold text-slate-900">Enquiry Submitted (Demo)</h4>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed max-w-md mx-auto">
          Thank you for reaching out to A.K. Home Tuition Classes. This demo enquiry has been added
          live to the Admin Dashboard under Admission Enquiries.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-4 px-4 py-2 text-xs font-semibold text-emerald-800 bg-white border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Student Name *
          </label>
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="e.g., Aarav Kumar"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-600/20 focus:border-royal-600"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Parent / Guardian Name *
          </label>
          <input
            type="text"
            value={parentName}
            onChange={(e) => setParentName(e.target.value)}
            placeholder="e.g., Ramesh Prasad"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-600/20 focus:border-royal-600"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Phone Number *
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-600/20 focus:border-royal-600 tabular-nums"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Class</label>
          <select
            value={classLevel}
            onChange={(e) => setClassLevel(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-600/20 focus:border-royal-600"
          >
            {Array.from({ length: 10 }, (_, i) => i + 1).map((c) => (
              <option key={c} value={c}>
                Class {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Board</label>
          <select
            value={board}
            onChange={(e) => setBoard(e.target.value as BoardType)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-600/20 focus:border-royal-600"
          >
            <option value="CBSE">CBSE</option>
            <option value="ICSE">ICSE</option>
            <option value="Bihar Board">Bihar Board</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Mode</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(['Online Classes', 'Home Tuition (Patna)', 'Both'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setPreferredMode(mode)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                preferredMode === mode
                  ? 'bg-royal-50 border-royal-600 text-royal-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Subjects or Message (Optional)
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us the subjects needed or preferred evening timings..."
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-royal-600/20 focus:border-royal-600 resize-none"
        />
      </div>

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <p className="text-xs text-slate-500">
          Demo form — saves locally to your browser’s Admin Enquiries view.
        </p>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Submit Enquiry
        </button>
      </div>
    </form>
  );
};
