import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Loader2 } from 'lucide-react';
import { skillCatalog } from '../../data/skills.js';
import { CATEGORIES, CATEGORY_ICONS } from '../../data/skillMeta.js';
import { cn } from '../../utils/cn.js';

export default function SkillNameField({ name, category, onNameChange, onCategoryChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(name);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) setQuery(name);
  }, [name, open]);

  useEffect(() => {
    const handler = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const normalized = query.trim().toLowerCase();
  const seen = new Set();
  const matches = skillCatalog
    .filter(
      (s) =>
        s.name.toLowerCase().includes(normalized) ||
        s.category.toLowerCase().includes(normalized)
    )
    .slice(0, 6);

  const pick = (skill) => {
    setQuery(skill.name);
    onNameChange(skill.name);
    onCategoryChange(skill.category);
    setOpen(false);
  };

  const isCatalog = CATEGORIES.some((c) => c === category);
  const unmatched = query.trim().length > 0 && !matches.some((m) => m.name === query.trim());

  const Suggestions = () =>
    matches.length > 0 ? (
      matches.map((skill) => {
        const Icon = CATEGORY_ICONS[skill.category] ?? Check;
        if (seen.has(skill.name + skill.category)) return null;
        seen.add(skill.name + skill.category);
        return (
          <li key={skill.name + skill.category}>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                pick(skill);
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors duration-150 hover:bg-accent-indigo/10"
            >
              <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', isCatalog && category === skill.category ? 'bg-accent-indigo/15 text-accent-indigo' : 'bg-[var(--surface-2)] text-app-muted')}>
                <Icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{skill.name}</span>
                <span className="block text-[11px] text-app-muted">{skill.category}</span>
              </span>
              <span className="ml-auto text-[10px] font-semibold text-app-muted">Tap to add</span>
            </button>
          </li>
        );
      })
    ) : (
      <li className="px-4 py-3 text-xs text-app-muted">No catalog match — we'll save it as a custom skill.</li>
    );

  return (
    <div ref={ref} className="relative w-full">
      <div className="flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm transition-all duration-200">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            onNameChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Type a skill — try “React”"
          className="w-full bg-transparent outline-none placeholder:text-app-muted/60"
        />
        <ChevronDown className={cn('size-4 shrink-0 text-app-muted transition-transform duration-200', open && 'rotate-180')} />
      </div>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -6, height: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-[calc(100%+6px)] z-20 max-h-64 overflow-auto rounded-2xl glass p-1 shadow-card"
          >
            <Suggestions />
          </motion.ul>
        )}
      </AnimatePresence>

      {unmatched && (
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-app-muted">
          <Loader2 className="size-3 animate-spin text-accent-indigo" />
          Custom skill — choose a category below.
        </p>
      )}
    </div>
  );
}