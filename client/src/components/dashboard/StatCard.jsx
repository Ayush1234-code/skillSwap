import { motion } from 'framer-motion';
import { BookOpen, Compass, Flame, PenTool, TrendingUp } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const ICONS = { PenTool, BookOpen, Compass, Flame };

const ACCENTS = {
  indigo: {
    tile: 'from-accent-indigo/15 to-accent-cyan/15',
    icon: 'text-accent-indigo',
    glow: 'shadow-indigo-500/30',
  },
  cyan: {
    tile: 'from-accent-cyan/15 to-accent-emerald/15',
    icon: 'text-accent-cyan',
    glow: 'shadow-cyan-500/30',
  },
  violet: {
    tile: 'from-accent-violet/15 to-accent-indigo/15',
    icon: 'text-accent-violet',
    glow: 'shadow-violet-500/30',
  },
  amber: {
    tile: 'from-accent-amber/15 to-accent-rose/15',
    icon: 'text-accent-amber',
    glow: 'shadow-amber-500/30',
  },
};

export default function StatCard({ stat, index }) {
  const Icon = ICONS[stat.icon] ?? PenTool;
  const accent = ACCENTS[stat.accent] ?? ACCENTS.indigo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 + index * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-3xl border bg-[var(--surface)] p-5 shadow-card transition-shadow duration-300 hover:shadow-glow"
    >
      <div className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-gradient-to-br opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />

      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            'grid size-11 place-items-center rounded-2xl bg-gradient-to-br shadow-lg transition-transform duration-300 group-hover:scale-110',
            accent.tile,
            accent.icon,
            accent.glow
          )}
        >
          <Icon className="size-5" />
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-accent-emerald/10 px-2 py-1 text-[11px] font-bold text-accent-emerald">
          <TrendingUp className="size-3" />
          {stat.change}
        </span>
      </div>

      <p className="mt-5 font-display text-4xl font-bold tracking-tight">{stat.value}</p>
      <p className="mt-1 text-sm font-semibold">{stat.label}</p>
      <p className="mt-0.5 truncate text-xs text-app-muted">{stat.detail}</p>

      <div className="mt-4 h-1 overflow-hidden rounded-full bg-[var(--surface-2)]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ delay: 0.5 + index * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan"
        />
      </div>
    </motion.div>
  );
}