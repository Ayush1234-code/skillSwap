import { motion } from 'framer-motion';
import { Check, Clock } from 'lucide-react';
import { badgeMeta } from '../../data/gamification.js';
import { cn } from '../../utils/cn.js';

export function BadgeCard({ badge, index = 0 }) {
  const meta = badgeMeta(badge.code);
  const unlocked = badge.unlocked;
  const Icon = meta.icon;
  const date = badge.unlockedAt
    ? new Date(badge.unlockedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.06 + index * 0.07, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'group relative overflow-hidden rounded-3xl border bg-[var(--surface)] p-5 shadow-card transition duration-300',
        unlocked ? 'hover:-translate-y-0.5 hover:shadow-glow' : 'opacity-60 saturate-0'
      )}
    >
      <div className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r', meta.gradient)} />

      <div className="flex items-start justify-between gap-3">
        <motion.span
          whileHover={unlocked ? { rotate: -8, scale: 1.12 } : undefined}
          className={cn(
            'grid size-14 place-items-center rounded-2xl transition',
            unlocked ? meta.tile : 'bg-[var(--surface-2)]'
          )}
        >
          <Icon className={cn('size-7', unlocked ? meta.accent : 'text-app-muted')} />
        </motion.span>

        {unlocked ? (
          <span className={cn('grid size-7 place-items-center rounded-full', meta.tile)}>
            <Check className={cn('size-4', meta.accent)} />
          </span>
        ) : (
          <span className="flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-2 py-1 text-[10px] font-semibold text-app-muted">
            <Clock className="size-3" />
            Locked
          </span>
        )}
      </div>

      <h3 className="mt-4 font-display text-base font-bold text-app-text">{badge.name}</h3>
      <p className="mt-1.5 text-xs leading-relaxed text-app-muted">{badge.description}</p>

      <div className="mt-4 flex items-center justify-between border-t pt-3 text-[11px]">
        <span className="font-semibold uppercase tracking-widest text-app-muted">{badge.category}</span>
        <span className={unlocked ? cn('font-semibold', meta.accent) : 'text-app-muted'}>
          {unlocked ? (date ? `Earned ${date}` : 'Unlocked') : 'Keep going'}
        </span>
      </div>
    </motion.div>
  );
}

export default function BadgeCollection({ badges }) {
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-indigo">Badge collection</p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-app-text">
            {unlockedCount} of {badges.length} earned
          </h2>
        </div>
        <p className="max-w-xs text-xs leading-relaxed text-app-muted">
          Badges unlock automatically as verified activity lands on your profile.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {badges.map((badge, i) => (
          <BadgeCard key={badge.code} badge={badge} index={i} />
        ))}
      </div>
    </motion.section>
  );
}