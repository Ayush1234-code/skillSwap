import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export default function Checkbox({ label, checked, onChange, className }) {
  return (
    <label className={cn('group flex cursor-pointer select-none items-center gap-2.5 text-sm text-app-muted', className)}>
      <span
        className={cn(
          'grid size-[18px] shrink-0 place-items-center rounded-md border transition-all duration-200',
          checked
            ? 'border-transparent bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm'
            : 'border-[var(--border)] group-hover:border-accent-indigo/40'
        )}
      >
        {checked && <Check className="size-3" strokeWidth={3.5} />}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      {label}
    </label>
  );
}