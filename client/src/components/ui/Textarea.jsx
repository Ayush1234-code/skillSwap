import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export default function Textarea({
  label,
  name,
  value,
  onChange,
  error,
  placeholder,
  maxLength = 160,
  rows = 4,
  icon: Icon,
  className,
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={name} className="mb-2 block text-sm font-medium">
          {label}
        </label>
      )}

      <div className="relative">
        <textarea
          id={name}
          name={name}
          rows={rows}
          maxLength={maxLength}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className={cn(
            'w-full resize-none rounded-xl border bg-[var(--surface)] px-4 py-3 text-sm text-app-text transition-all duration-200 outline-none placeholder:text-app-muted/60 focus:ring-2',
            Icon && 'pl-11',
            error
              ? 'border-accent-rose/60 focus:border-accent-rose/50 focus:ring-accent-rose/20'
              : 'border-[var(--border)] focus:border-accent-indigo/50 focus:ring-accent-indigo/20',
            className
          )}
        />
        {Icon && (
          <span
            className={cn(
              'pointer-events-none absolute left-3.5 top-4 transition-colors duration-200',
              focused ? 'text-accent-indigo' : 'text-app-muted'
            )}
          >
            <Icon className="size-[18px]" />
          </span>
        )}
        {maxLength > 0 && (
          <span
            className={cn(
              'absolute bottom-3 right-3.5 text-[11px]',
              value.length >= maxLength ? 'text-accent-rose' : 'text-app-muted'
            )}
          >
            {value.length}/{maxLength}
          </span>
        )}
      </div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            key="textarea-error"
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 6 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="flex items-center gap-1.5 overflow-hidden text-xs text-accent-rose"
          >
            <AlertCircle className="size-3.5 shrink-0" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}