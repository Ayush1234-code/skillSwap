import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export default function InterestChip({ label, selected, onClick, index }) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, scale: 0.88 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.035, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-300',
        selected
          ? 'border-transparent bg-gradient-to-r from-accent-indigo to-accent-cyan text-white shadow-glow-sm'
          : 'bg-[var(--surface)] text-app-muted hover:border-accent-indigo/40 hover:text-app-text'
      )}
    >
      {selected && <Check className="size-3.5" strokeWidth={3} />}
      {label}
    </motion.button>
  );
}