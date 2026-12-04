import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export default function SkillSelect({ label, value, onChange, options }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="w-full">
      {label && <p className="mb-2 text-sm font-medium">{label}</p>}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          'flex w-full items-center justify-between rounded-xl border bg-[var(--surface)] px-4 py-3 text-sm transition-all duration-200 outline-none focus:border-accent-indigo/50 focus:ring-2 focus:ring-accent-indigo/20',
          open ? 'border-accent-indigo/50' : 'border-[var(--border)]'
        )}
      >
        <span className={cn(value ? 'text-app-text' : 'text-app-muted')}>{value ?? 'Select…'}</span>
        <ChevronDown className={cn('size-4 text-app-muted transition-transform duration-200', open && 'rotate-180')} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -6, height: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-1.5 overflow-hidden rounded-2xl glass shadow-card"
          >
            {options.map((option) => (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={value === option}
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between px-4 py-2.5 text-sm transition-colors duration-150',
                    value === option
                      ? 'font-medium text-accent-indigo'
                      : 'text-app-text hover:bg-accent-indigo/10'
                  )}
                >
                  {option}
                  {value === option && <Check className="size-4" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}