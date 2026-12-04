import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Plus, Search } from 'lucide-react';
import Button from '../ui/Button.jsx';
import SkillCard from './SkillCard.jsx';
import { cn } from '../../utils/cn.js';

export default function SkillSection({ title, subtitle, icon: Icon, tint, mode, skills, onAdd, onEdit, onDelete, verificationByName = {} }) {
  const [query, setQuery] = useState('');

  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? skills.filter(
        (s) => s.name.toLowerCase().includes(normalized) || s.category.toLowerCase().includes(normalized)
      )
    : skills;

  const tintMap = {
    indigo: 'bg-accent-indigo/15 text-accent-indigo',
    cyan: 'bg-accent-cyan/15 text-accent-cyan',
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-3xl border bg-[var(--surface)]/60 p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={cn('grid size-11 place-items-center rounded-2xl', tintMap[tint])}>
            <Icon className="size-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold tracking-tight">{title}</h2>
              <span className="rounded-full glass px-2 py-0.5 text-[11px] font-bold text-app-muted">
                {skills.length}
              </span>
            </div>
            <p className="text-xs text-app-muted">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-full border bg-[var(--surface)] px-3.5 py-2 transition-colors focus-within:border-accent-indigo/50 sm:flex">
            <Search className="size-4 text-app-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills…"
              className="w-36 bg-transparent text-xs outline-none placeholder:text-app-muted/60 focus:w-44"
            />
          </div>
          <Button size="sm" onClick={onAdd}>
            <Plus className="size-3.5" />
            Add skill
          </Button>
        </div>
      </div>

      {query && (
        <div className="mt-4 flex items-center justify-between sm:hidden">
          <p className="flex items-center gap-1.5 text-xs text-app-muted">
            <Search className="size-3.5" />
            Searching {title.toLowerCase()}…
          </p>
          <button type="button" onClick={() => setQuery('')} className="text-[11px] font-semibold text-accent-indigo">
            Clear
          </button>
        </div>
      )}

      <AnimatePresence mode="popLayout">
        {filtered.length > 0 ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {filtered.map((skill, i) => (
              <SkillCard
                key={skill.id}
                skill={skill}
                mode={mode}
                index={i}
                onEdit={onEdit}
                onDelete={onDelete}
                verification={verificationByName[skill.name.toLowerCase()]}
              />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mt-6 rounded-2xl border border-dashed p-10 text-center"
          >
            <p className="text-sm font-semibold">
              {query ? `No matches for “${query}”` : `No skills listed yet`}
            </p>
            <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-app-muted">
              {query
                ? 'Try a different name or category.'
                : 'Add your first skill to sharpen your AI matches.'}
            </p>
            {!query && (
              <Button size="sm" onClick={onAdd} className="mt-5">
                <Plus className="size-3.5" />
                Add {mode === 'teach' ? 'skill to teach' : 'skill to learn'}
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}