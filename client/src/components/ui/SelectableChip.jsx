import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export default function SelectableChip({ label, selected, onClick, className }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-300',
        selected
          ? 'border-transparent bg-gradient-to-r from-accent-indigo to-accent-cyan text-white shadow-glow-sm'
          : 'bg-[var(--surface)] text-app-muted hover:border-accent-indigo/40 hover:text-app-text',
        className
      )}
    >
      {selected && (
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 22 }}>
          <Check className="size-3.5" strokeWidth={3} />
        </motion.span>
      )}
      {label}
    </motion.button>
  );
}