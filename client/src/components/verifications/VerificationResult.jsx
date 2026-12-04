import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ClipboardList, RotateCcw, X } from 'lucide-react';
import ScoreRing from '../home/ScoreRing.jsx';
import VerifiedBadge from './VerifiedBadge.jsx';
import { LEVEL_META, formatDate, formatDuration } from '../../data/verifications.js';
import { cn } from '../../utils/cn.js';

export default function VerificationResult({ result, onRestart, onViewHistory }) {
  const meta = LEVEL_META[result.level] ?? LEVEL_META.Beginner;
  const [reveal, setReveal] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReveal(true), 400);
    return () => clearTimeout(t);
  }, []);

  const mcqQuestions = result.questions?.filter((q) => q.type === 'multiple_choice') ?? [];
  const practicalQuestions = result.questions?.filter((q) => q.type === 'practical') ?? [];
  const correctCount = mcqQuestions.filter((q) => q.isCorrect).length;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Score hero */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl border bg-[var(--surface)] p-6 text-center shadow-card sm:p-8"
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-app-muted">Verification result</p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {result.skill}
        </h2>

        <div className="mt-6 flex items-center justify-center gap-5">
          <ScoreRing value={result.score} size={110} />
          <div className="space-y-2.5 text-left">
            <VerifiedBadge level={result.level} size="md" />
            <p className={cn('max-w-56 text-xs text-app-muted', meta.text && 'text-app-muted')}>{meta.blurb}</p>
            <p className="text-[11px] text-app-muted">
              {result.claimedLevel} claimed · earned <span className="tabular-nums">{result.earnedScore}/{result.maxScore}</span>
            </p>
          </div>
        </div>

        {reveal && (
          <div className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border bg-[var(--surface-2)]/40 px-3 py-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-app-muted">MCQ</p>
              <p className="mt-0.5 font-display text-sm font-bold tabular-nums">{result.mcqScore}/100</p>
            </div>
            <div className="rounded-2xl border bg-[var(--surface-2)]/40 px-3 py-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-app-muted">Practical</p>
              <p className="mt-0.5 font-display text-sm font-bold tabular-nums">{result.practicalScore}/100</p>
            </div>
            <div className="rounded-2xl border bg-[var(--surface-2)]/40 px-3 py-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-app-muted">Correct MCQ</p>
              <p className="mt-0.5 font-display text-sm font-bold tabular-nums">
                {correctCount}/{mcqQuestions.length}
              </p>
            </div>
            <div className="rounded-2xl border bg-[var(--surface-2)]/40 px-3 py-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-app-muted">Time taken</p>
              <p className="mt-0.5 font-display text-sm font-bold tabular-nums">{formatDuration(result.timeSpentSeconds)}</p>
            </div>
          </div>
        )}
      </motion.div>

      {/* AI feedback */}
      {result.feedback && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="rounded-3xl border border-accent-cyan/20 bg-gradient-to-br from-accent-cyan/10 to-transparent p-5 shadow-card"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-cyan">AI feedback</p>
          <p className="mt-2 text-sm leading-relaxed text-app-text/90">{result.feedback}</p>
        </motion.div>
      )}

      {/* Question breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="space-y-3"
      >
        {result.questions?.map((q, i) => (
          <div key={q.id ?? i} className="rounded-2xl border bg-[var(--surface)] p-4 shadow-card">
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full',
                  q.isCorrect ? 'bg-accent-emerald/15 text-accent-emerald' : 'bg-accent-rose/15 text-accent-rose'
                )}
              >
                {q.isCorrect ? <Check className="size-3.5" /> : <X className="size-3.5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug">{q.question}</p>
                {q.type === 'multiple_choice' ? (
                  <p className="mt-1 text-xs text-app-muted">
                    You answered: <span className="text-app-text/80">{q.userAnswer}</span>
                  </p>
                ) : (
                  <p className={cn('mt-1.5 rounded-xl bg-[var(--surface-2)]/50 px-3 py-2 text-xs leading-relaxed', !q.userAnswer && 'italic text-app-muted/60')}>
                    {q.userAnswer || 'No answer given'}
                  </p>
                )}
              </div>
              <span className="shrink-0 text-xs font-bold tabular-nums text-app-muted">+{q.points}</span>
            </div>
          </div>
        ))}
      </motion.div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 hover:shadow-indigo-500/45"
        >
          <RotateCcw className="size-4" />
          Verify another skill
        </button>
        <button
          type="button"
          onClick={onViewHistory}
          className="inline-flex items-center gap-2 rounded-full border px-6 py-2.5 text-sm font-medium text-app-muted transition-all hover:border-accent-indigo/40 hover:text-app-text"
        >
          <ClipboardList className="size-4" />
          View my verified skills
        </button>
        {result.verifiedAt && (
          <span className="w-full text-center text-[11px] text-app-muted">Verified {formatDate(result.verifiedAt)}</span>
        )}
      </div>
    </div>
  );
}