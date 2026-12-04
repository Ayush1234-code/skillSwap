import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export default function ExperienceCard({ level, selected, onClick, index }) {
  const Icon = level.icon;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'group relative w-full rounded-2xl border p-5 text-left transition-all duration-300',
        selected
          ? 'border-accent-indigo/60 bg-accent-indigo/[0.08] ring-2 ring-accent-indigo/20 shadow-glow-sm'
          : 'bg-[var(--surface)] hover:-translate-y-0.5 hover:border-accent-indigo/35'
      )}
    >
      {selected && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 20 }}
          className="absolute right-4 top-4 grid size-6 place-items-center rounded-full bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm"
        >
          <Check className="size-3.5" strokeWidth={3} />
        </motion.span>
      )}

      <span
        className={cn(
          'grid size-11 place-items-center rounded-xl transition-all duration-300',
          selected
            ? 'bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm'
            : 'bg-accent-indigo/10 text-accent-indigo'
        )}
      >
        <Icon className="size-5" />
      </span>
      <p className="mt-4 font-display text-base font-semibold">{level.label}</p>
      <p className="mt-1 text-xs leading-relaxed text-app-muted">{level.desc}</p>
    </motion.button>
  );
}