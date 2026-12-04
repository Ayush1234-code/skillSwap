import { motion } from 'framer-motion';
import { MapPin, Trophy } from 'lucide-react';
import AnimatedCounter from '../ui/AnimatedCounter.jsx';
import { cn } from '../../utils/cn.js';

const RANK_COLORS = {
  1: 'text-accent-amber bg-accent-amber/10',
  2: 'text-app-text bg-[var(--surface-2)]',
  3: 'text-[#cd7f32] bg-[#cd7f32]/10',
};

export default function Leaderboard({ rows }) {
  const you = rows.find((r) => r.isMe);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.28, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-amber">Community</p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-app-text">Top swappers</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-app-muted">
          <Trophy className="size-4 text-accent-amber" />
          Updated live from the leaderboard
        </span>
      </div>

      <div className="mt-6 space-y-2.5">
        {rows.map((row, i) => {
          const medal = RANK_COLORS[row.rank] ?? 'text-app-muted bg-[var(--surface-2)]';
          return (
            <motion.div
              key={row.id}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.32 + i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                'flex items-center gap-4 rounded-2xl border px-4 py-3 transition',
                row.isMe
                  ? 'border-accent-indigo/40 bg-accent-indigo/10 shadow-card'
                  : 'bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)]'
              )}
            >
              <span
                className={cn(
                  'grid size-8 shrink-0 place-items-center rounded-xl text-sm font-bold',
                  medal
                )}
              >
                {row.rank}
              </span>

              <span
                className={cn(
                  'grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br text-xs font-bold text-white shadow-card',
                  row.gradient
                )}
              >
                {row.initials}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-app-text">
                  {row.name}
                  {row.isMe && <span className="ml-2 text-[10px] font-semibold uppercase tracking-widest text-accent-indigo">You</span>}
                </p>
                {row.location && (
                  <p className="flex items-center gap-1 text-[11px] text-app-muted">
                    <MapPin className="size-3" />
                    {row.location}
                  </p>
                )}
              </div>

              <div className="text-right">
                <p className="font-display text-lg font-bold tabular-nums text-app-text">
                  <AnimatedCounter to={row.points} duration={1.2} />
                </p>
                <p className="text-[10px] text-app-muted">
                  <span className="font-semibold text-app-text">{row.badges}</span> badges
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {you && (
        <p className="mt-4 text-center text-[11px] text-app-muted">
          You're ranked <span className="font-bold text-app-text">#{you.rank}</span> right now — keep banking those sessions.
        </p>
      )}
    </motion.section>
  );
}