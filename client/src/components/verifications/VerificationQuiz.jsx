import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Clock3, Loader2 } from 'lucide-react';
import { DIFFICULTY_META, formatTimeLeft } from '../../data/verifications.js';
import { cn } from '../../utils/cn.js';

export default function VerificationQuiz({ verification, onComplete }) {
  const { questions, timeLimitSeconds, startedAt } = verification;
  const total = questions?.length ?? 0;

  const [answers, setAnswers] = useState(() => new Map());
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(() => {
    const elapsed = (Date.now() - new Date(startedAt).getTime()) / 1000;
    return Math.max(0, timeLimitSeconds - Math.floor(elapsed));
  });
  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);

  const question = questions[index];

  const answered = useMemo(() => [...answers.values()].filter((v) => v !== '' && v != null).length, [answers]);

  const isAnswered = (qid) => {
    const v = answers.get(qid);
    return v !== '' && v != null;
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((sec) => {
        if (sec <= 1) {
          clearInterval(timer);
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (timeLeft === 0 && !submittedRef.current) {
      submittedRef.current = true;
      onComplete([...answers.entries()]);
    }
  }, [timeLeft]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelect = (qid, value) => {
    if (submitting) return;
    setAnswers((prev) => {
      const next = new Map(prev);
      next.set(qid, value);
      return next;
    });
  };

  const handleSubmit = () => {
    if (submitting) return;
    setSubmitting(true);
    onComplete([...answers.entries()]);
  };

  const progress = total ? (answered / total) * 100 : 0;
  const lowTime = timeLeft <= 60;

  return (
    <div className="space-y-5">
      {/* Sticky control bar */}
      <div className="sticky top-2 z-20 rounded-3xl border bg-[var(--surface)]/90 p-4 shadow-card backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold tracking-tight">{verification.skill}</p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-app-muted">
              <span className="rounded-full border bg-[var(--surface-2)]/60 px-2 py-0.5">
                {verification.claimedLevel} claimed
              </span>
              <span className="rounded-full border px-2 py-0.5 text-[10px] font-medium">
                {DIFFICULTY_META[verification.difficulty]?.label ?? verification.difficulty}
              </span>
              <span className="text-app-muted/70">{answered}/{total} answered</span>
            </div>
          </div>
          <div
            className={cn(
              'flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-sm font-bold tabular-nums',
              lowTime
                ? 'border-accent-rose/40 bg-accent-rose/10 text-accent-rose'
                : 'border-accent-indigo/30 bg-accent-indigo/10 text-accent-indigo'
            )}
          >
            {lowTime && <AlertTriangle className="size-4" />}
            {!lowTime && <Clock3 className="size-4" />}
            {formatTimeLeft(timeLeft)}
          </div>
        </div>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      {/* Question */}
      <motion.div
        key={question?.id}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border bg-[var(--surface)] p-5 shadow-card sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full border border-accent-indigo/30 bg-accent-indigo/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-accent-indigo">
            {index + 1} / {total}
          </span>
          <span className="text-[11px] font-medium text-app-muted">
            {question?.type === 'multiple_choice' ? 'Multiple choice' : 'Practical · short written answer'}
          </span>
        </div>

        <p className="mt-3 font-display text-lg font-semibold leading-snug tracking-tight sm:text-xl">
          {question?.question}
        </p>

        {question?.type === 'multiple_choice' ? (
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {question.choices?.map((choice, ci) => {
              const selected = answers.get(question.id) === ci;
              return (
                <button
                  key={ci}
                  type="button"
                  onClick={() => handleSelect(question.id, ci)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-left text-sm transition-all duration-200',
                    selected
                      ? 'border-transparent bg-gradient-to-r from-accent-indigo/20 to-accent-cyan/20 ring-2 ring-accent-indigo/60'
                      : 'bg-[var(--surface-2)]/40 hover:border-accent-indigo/40 hover:bg-[var(--surface-2)]'
                  )}
                >
                  <span
                    className={cn(
                      'grid size-5 shrink-0 place-items-center rounded-full border text-[11px] font-bold',
                      selected ? 'border-accent-indigo bg-accent-indigo text-white' : 'border-app-muted/40 text-app-muted'
                    )}
                  >
                    {String.fromCharCode(65 + ci)}
                  </span>
                  {choice}
                </button>
              );
            })}
          </div>
        ) : (
          <textarea
            value={answers.get(question.id) ?? ''}
            onChange={(e) => handleSelect(question.id, e.target.value)}
            rows={5}
            maxLength={2000}
            placeholder="Explain your reasoning concisely — 2 to 4 sentences."
            className="mt-4 w-full resize-y rounded-2xl border bg-[var(--surface-2)]/40 px-4 py-3 text-sm outline-none transition-colors placeholder:text-app-muted/60 focus:border-accent-indigo/60 focus:ring-2 focus:ring-accent-indigo/30"
          />
        )}
      </motion.div>

      {/* Nav */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="rounded-full border px-5 py-2.5 text-sm font-medium text-app-muted transition-all hover:border-accent-indigo/40 hover:text-app-text disabled:opacity-40 disabled:hover:border-[var(--border)] disabled:hover:text-app-muted"
        >
          Back
        </button>

        <div className="flex items-center gap-2.5">
          <span className="hidden text-xs text-app-muted sm:block">
            {answered === total ? 'All answered — submit when ready.' : `${total - answered} left`}
          </span>
          {index < total - 1 ? (
            <button
              type="button"
              onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}
              className={cn(
                'rounded-full px-6 py-2.5 text-sm font-medium transition-all',
                isAnswered(question?.id)
                  ? 'bg-gradient-to-r from-accent-indigo to-accent-cyan text-white'
                  : 'bg-[var(--surface-2)] text-app-muted'
              )}
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || answered === 0}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 hover:shadow-indigo-500/45 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
              {answered === total ? 'Submit' : 'Submit early'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}