import { motion } from 'framer-motion';
import { Award, Flame, Medal, Sparkles, Star } from 'lucide-react';
import AnimatedCounter from '../ui/AnimatedCounter.jsx';

export default function PointsCard({ gamification, index = 0 }) {
  const { points = 0, level, streak = { current: 0, best: 0 }, rank } = gamification;
  const progress = level?.nextMin != null ? level.progressPct ?? 0 : 100;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 + index * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-accent-indigo/12 via-[var(--surface)] to-accent-amber/10 p-6 shadow-card sm:p-8"
    >
      <div className="pointer-events-none absolute -right-14 -top-14 size-48 rounded-full bg-accent-amber/10 blur-[70px]" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 size-48 rounded-full bg-accent-cyan/10 blur-[70px]" />

      <div className="relative grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-accent-amber">
            <Award className="size-3.5" />
            Points balance
          </p>
          <div className="mt-3 flex items-end gap-2">
            <span className="bg-gradient-to-r from-accent-amber to-accent-rose bg-clip-text font-display text-6xl font-bold leading-none tracking-tight text-transparent">
              <AnimatedCounter to={points} />
            </span>
            <span className="pb-1 text-sm font-semibold text-app-muted">pts</span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-indigo/30 bg-accent-indigo/10 px-3 py-1 text-xs font-bold text-accent-indigo">
              <Star className="size-3.5" />
              Level {level?.tier ?? 1} · {level?.title ?? 'Rising Star'}
            </span>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-[11px] text-app-muted">
              <span>
                {level?.nextMin != null ? `${progress}% to next level` : 'Max level reached'}
              </span>
              <span className="font-semibold text-app-text">
                {level?.nextMin != null ? `${points}/${level.nextMin}` : `${points} pts`}
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(4, progress)}%` }}
                transition={{ delay: 0.4, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-accent-indigo to-accent-amber"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 self-center">
          <div className="rounded-2xl border bg-[var(--surface)]/80 p-4 shadow-card">
            <span className="grid size-9 place-items-center rounded-xl bg-accent-rose/10 text-accent-rose">
              <Flame className="size-4.5" />
            </span>
            <p className="mt-3 font-display text-2xl font-bold tabular-nums">
              <AnimatedCounter to={streak.current ?? 0} duration={1.4} />
            </p>
            <p className="text-[11px] font-medium text-app-muted">day streak</p>
            <p className="mt-0.5 text-[10px] text-app-muted">best {streak.best ?? 0} · keep it going</p>
          </div>
          <div className="rounded-2xl border bg-[var(--surface)]/80 p-4 shadow-card">
            <span className="grid size-9 place-items-center rounded-xl bg-accent-emerald/10 text-accent-emerald">
              <Medal className="size-4.5" />
            </span>
            <p className="mt-3 font-display text-2xl font-bold tabular-nums">
              {rank?.position != null ? (
                <AnimatedCounter to={rank.position} duration={1.2} />
              ) : '—'}
            </p>
            <p className="text-[11px] font-medium text-app-muted">leaderboard rank</p>
            <p className="mt-0.5 text-[10px] text-app-muted">of {rank?.total ?? 0} swappers</p>
          </div>
          <span className="sr-only">Powered by verified activity</span>
        </div>
      </div>

      <p className="relative mt-6 flex items-center gap-1.5 text-[11px] text-app-muted">
        <Sparkles className="size-3.5 text-accent-cyan" />
        Points are earned server-side for completed sessions, teaching, goals and verifications — no shortcuts.
      </p>
    </motion.section>
  );
}