import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgeCheck, BookOpenCheck, ClipboardList, Loader2, ShieldCheck, Timer } from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell.jsx';
import VerifiedBadge from '../components/verifications/VerifiedBadge.jsx';
import VerificationQuiz from '../components/verifications/VerificationQuiz.jsx';
import VerificationResult from '../components/verifications/VerificationResult.jsx';
import {
  fetchMyVerifications,
  fetchVerification,
  startVerification,
  submitVerification,
} from '../lib/verifications.js';
import { userSkillsTeaching, userSkillsLearning } from '../data/userSkills.js';
import { loadLocal } from '../utils/storage.js';
import { EXPERIENCE_LEVELS, LEVEL_META, formatDate } from '../data/verifications.js';
import { cn } from '../utils/cn.js';

const STORAGE_KEY = 'skillswap:skills';

export default function Verification() {
  const [phase, setPhase] = useState('start');
  const [skill, setSkill] = useState('');
  const [claimedLevel, setClaimedLevel] = useState('Intermediate');
  const [verification, setVerification] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState({ list: true, start: false, submit: false });
  const [error, setError] = useState('');

  const profileSkills = useMemo(() => {
    const raw = loadLocal(STORAGE_KEY);
    const teaching = raw?.teaching ?? userSkillsTeaching;
    const learning = raw?.learning ?? userSkillsLearning;
    return [
      ...teaching.map((s) => ({ skill: s.name, level: s.level })),
      ...learning.map((s) => ({ skill: s.name, level: s.level })),
    ].filter((s) => s.skill);
  }, []);

  const refreshHistory = useCallback(async () => {
    setLoading((l) => ({ ...l, list: true }));
    try {
      const data = await fetchMyVerifications();
      setHistory(data ?? []);
    } catch {
      setHistory([]);
    } finally {
      setLoading((l) => ({ ...l, list: false }));
    }
  }, []);

  useEffect(() => {
    refreshHistory();
  }, [refreshHistory]);

  const applyProfileSkill = (name) => {
    const match = profileSkills.find((s) => s.skill.toLowerCase() === name.toLowerCase());
    setSkill(name);
    if (match && EXPERIENCE_LEVELS.includes(match.level)) setClaimedLevel(match.level);
  };

  const handleBegin = async (e) => {
    e.preventDefault();
    const s = skill.trim();
    if (!s) return;
    setError('');
    setLoading((l) => ({ ...l, start: true }));
    try {
      const v = await startVerification({ skill: s, claimedLevel });
      setVerification(v);
      setResult(null);
      setPhase('quiz');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading((l) => ({ ...l, start: false }));
    }
  };

  const handleQuizComplete = async (entries) => {
    if (!verification) return;
    setLoading((l) => ({ ...l, submit: true }));
    setError('');
    try {
      const answers = entries.map(([questionId, answer]) => ({ questionId, answer }));
      const res = await submitVerification(verification.id, answers);
      setResult(res);
      setPhase('result');
      refreshHistory();
    } catch (err) {
      setError(err.message);
      const stuck = await fetchVerification(verification.id);
      if (stuck?.status === 'EXPIRED' || err.message.toLowerCase().includes('expired')) {
        setPhase('start');
        setVerification(null);
      } else {
        setPhase('result');
        setResult(stuck);
      }
    } finally {
      setLoading((l) => ({ ...l, submit: false }));
    }
  };

  const backToStart = useCallback(() => {
    setVerification(null);
    setResult(null);
    setError('');
    setPhase('start');
    refreshHistory();
  }, [refreshHistory]);

  const completed = history.filter((h) => h.status === 'COMPLETED');

  return (
    <DashboardShell>
      <AnimatePresence mode="wait">
        {phase === 'quiz' && verification && (
          <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <VerificationQuiz verification={verification} onComplete={handleQuizComplete} />
          </motion.div>
        )}

        {phase === 'result' && result && (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <VerificationResult result={result} onRestart={backToStart} onViewHistory={backToStart} />
          </motion.div>
        )}

        {phase === 'start' && (
          <motion.div
            key="start"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-end justify-between gap-4"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-app-muted">Prove your skills</p>
                <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  Skill <span className="text-gradient">Verification</span>
                </h1>
                <p className="mt-1.5 max-w-xl text-sm text-app-muted">
                  Take an AI-graded quiz on any skill. Pass it and earn an official verified badge you can show in your profile.
                </p>
              </div>
              <span className="flex items-center gap-1.5 rounded-2xl border bg-[var(--surface)] px-3.5 py-2 text-xs text-app-muted shadow-card">
                <ShieldCheck className="size-4 text-accent-emerald" />
                Score is graded on the server — no shortcuts
              </span>
            </motion.div>

            <div className="grid gap-6 lg:grid-cols-5">
              {/* Start card */}
              <div className="lg:col-span-3">
                <form onSubmit={handleBegin} className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card">
                  <div className="flex items-center gap-2">
                    <span className="grid size-9 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500/80 text-white shadow-glow">
                      <BookOpenCheck className="size-5" />
                    </span>
                    <div>
                      <h2 className="font-display text-sm font-bold tracking-tight">Start a verification</h2>
                      <p className="text-xs text-app-muted">5 minutes · 4 multiple choice + 2 practical questions</p>
                    </div>
                  </div>

                  <label className="mt-5 block">
                    <span className="text-xs font-semibold uppercase tracking-wider text-app-muted">Skill</span>
                    <input
                      list="profile-skills"
                      value={skill}
                      onChange={(e) => applyProfileSkill(e.target.value)}
                      placeholder="e.g. Java, Spanish, Public Speaking"
                      required
                      className="mt-1.5 w-full rounded-2xl border bg-[var(--surface-2)]/40 px-4 py-3 text-sm outline-none transition-colors placeholder:text-app-muted/60 focus:border-accent-indigo/60 focus:ring-2 focus:ring-accent-indigo/30"
                    />
                    <datalist id="profile-skills">
                      {profileSkills.map((s) => (
                        <option key={s.skill} value={s.skill} />
                      ))}
                    </datalist>
                  </label>

                  <label className="mt-4 block">
                    <span className="text-xs font-semibold uppercase tracking-wider text-app-muted">Claimed experience level</span>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {EXPERIENCE_LEVELS.map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setClaimedLevel(lvl)}
                          className={cn(
                            'rounded-2xl border px-3 py-2.5 text-sm font-medium transition-all',
                            claimedLevel === lvl
                              ? 'border-transparent bg-gradient-to-r from-accent-indigo to-accent-cyan text-white shadow-glow-sm'
                              : 'bg-[var(--surface-2)]/40 text-app-muted hover:border-accent-indigo/40 hover:text-app-text'
                          )}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </label>

                  <p className="mt-4 flex items-start gap-2 rounded-2xl border border-accent-amber/25 bg-accent-amber/10 px-4 py-3 text-xs leading-relaxed text-app-muted">
                    <Timer className="mt-0.5 size-4 shrink-0 text-accent-amber" />
                    Difficulty adapts to your claimed level, and harder probes are mixed in to catch inflated self-assessments.
                  </p>

                  {error && (
                    <p className="mt-4 rounded-2xl border border-accent-rose/30 bg-accent-rose/10 px-4 py-2.5 text-sm text-accent-rose">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={loading.start || !skill.trim()}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan px-6 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 hover:shadow-indigo-500/45 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    {loading.start ? <Loader2 className="size-4 animate-spin" /> : <BadgeCheck className="size-4" />}
                    Generate questions & start
                  </button>
                </form>
              </div>

              {/* History */}
              <div className="lg:col-span-2">
                <div className="rounded-3xl border bg-[var(--surface)] p-5 shadow-card">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="size-4 text-accent-indigo" />
                    <h2 className="font-display text-sm font-bold tracking-tight">My verified skills</h2>
                  </div>

                  {loading.list ? (
                    <div className="grid min-h-32 place-items-center">
                      <Loader2 className="size-6 animate-spin text-accent-indigo" />
                    </div>
                  ) : completed.length === 0 ? (
                    <p className="mt-4 rounded-2xl border border-dashed p-6 text-center text-xs text-app-muted">
                      No verifications yet. Your earned badges will appear here.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {completed.map((v) => {
                        const meta = LEVEL_META[v.level] ?? LEVEL_META.Beginner;
                        return (
                          <div
                            key={v.id}
                            className="flex items-center justify-between gap-3 rounded-2xl border bg-[var(--surface-2)]/40 px-4 py-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold">{v.skill}</p>
                              <p className="text-[11px] text-app-muted">{formatDate(v.verifiedAt)}</p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className={cn('rounded-full px-2 py-0.5 text-xs font-bold tabular-nums', meta.badge)}>
                                {v.score}
                              </span>
                              <VerifiedBadge level={v.level} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardShell>
  );
}