import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import type { Quiz } from '../../types/lms';
import { useLMS } from '../../context/LMSContext';

interface QuizRunnerProps {
  quiz: Quiz;
  onExit: () => void;
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({ quiz, onExit }) => {
  const { recordQuizAttempt } = useLMS();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(Math.max(1, quiz.durationMinutes) * 60);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = useCallback(() => {
    if (submitted) return;
    let score = 0;
    quiz.questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) score += 1;
    });
    const total = quiz.questions.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    setSubmitted(true);
    recordQuizAttempt({
      quizId: quiz.id,
      quizTitle: quiz.title,
      score,
      total,
      percentage,
      submittedAt: new Date().toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      answers,
    });
  }, [answers, quiz, recordQuizAttempt, submitted]);

  useEffect(() => {
    if (submitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [submitted]);

  useEffect(() => {
    if (secondsLeft === 0 && !submitted) {
      handleSubmit();
    }
  }, [secondsLeft, submitted, handleSubmit]);

  const handleRetake = () => {
    setAnswers({});
    setSecondsLeft(Math.max(1, quiz.durationMinutes) * 60);
    setSubmitted(false);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = quiz.questions.length - answeredCount;
  const correctCount = quiz.questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const pct =
    quiz.questions.length > 0 ? Math.round((correctCount / quiz.questions.length) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade">
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-royal-700 hover:underline mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Tests
          </button>
          <h2 className="text-lg font-bold text-slate-900">{quiz.title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Class {quiz.classLevel} · {quiz.subject} · {quiz.questions.length} MCQ Questions
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border font-mono text-sm font-semibold tabular-nums ${
              secondsLeft < 60 && !submitted
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>
          {!submitted && (
            <button
              type="button"
              onClick={handleSubmit}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Submit Test
            </button>
          )}
        </div>
      </div>

      {submitted && (
        <div className="bg-white border border-emerald-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <p className="text-xs font-semibold text-emerald-700">Automatic Evaluation Complete</p>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">
              Score: {correctCount} / {quiz.questions.length} ({pct}%)
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              {pct >= 75
                ? 'Strong understanding of the chapter. Keep practicing regularly.'
                : 'Good attempt. Review the explanations below and revisit the lesson notes.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-royal-700 bg-royal-50 hover:bg-royal-100 rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Retake Test
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 rounded-lg whitespace-nowrap cursor-pointer"
            >
              Return to Tests
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {quiz.questions.map((q, index) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctIndex;
          return (
            <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3 mb-4">
                <h3 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                  <span className="font-mono text-royal-600 mr-2 tabular-nums">
                    Q{index + 1}.
                  </span>
                  {q.question}
                </h3>
                {submitted && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                      isCorrect ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" /> {picked === undefined ? 'Skipped' : 'Incorrect'}
                      </>
                    )}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const selected = picked === optIdx;
                  let btnStyle =
                    'border-slate-200 bg-white text-slate-700 hover:border-royal-300 hover:bg-royal-50/40';
                  if (!submitted && selected) {
                    btnStyle = 'border-royal-600 bg-royal-50 text-royal-800 font-semibold';
                  }
                  if (submitted) {
                    if (optIdx === q.correctIndex) {
                      btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                    } else if (selected && optIdx !== q.correctIndex) {
                      btnStyle = 'border-red-400 bg-red-50 text-red-800';
                    } else {
                      btnStyle = 'border-slate-200 bg-slate-50 text-slate-500';
                    }
                  }
                  return (
                    <button
                      key={`${q.id}-${optIdx}`}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`text-left px-4 py-3 text-sm rounded-lg border transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                    >
                      <span className="font-mono text-xs mr-2 opacity-70">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">Explanation:</strong> {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-600 tabular-nums">
            Answered <strong className="text-slate-900">{answeredCount}</strong> of{' '}
            <strong className="text-slate-900">{quiz.questions.length}</strong> questions
            {unansweredCount > 0 && (
              <span className="text-amber-warm-700 ml-1">
                ({unansweredCount} unanswered)
              </span>
            )}
          </p>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer"
          >
            Submit Answers
          </button>
        </div>
      )}
    </div>
  );
};
