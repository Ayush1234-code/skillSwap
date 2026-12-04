import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Search, Sparkles, X } from 'lucide-react';
import { skillCatalog, popularSkills } from '../../data/skills.js';
import { skillProficiency } from '../../data/onboarding.js';
import { cn } from '../../utils/cn.js';

const DEFAULT_LEVEL = 'Intermediate';

export default function SkillPicker({ selected, onChange, description }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const normalized = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!normalized) return [];
    return skillCatalog
      .filter(
        (s) =>
          s.name.toLowerCase().includes(normalized) || s.category.toLowerCase().includes(normalized)
      )
      .slice(0, 6);
  }, [normalized]);

  const addable = results.filter((r) => !selected.some((s) => s.name === r.name));

  const addSkill = (skill, level = DEFAULT_LEVEL) => {
    if (selected.some((s) => s.name === skill.name)) return;
    onChange([...selected, { name: skill.name, category: skill.category, level }]);
    setQuery('');
    setOpen(false);
  };

  const removeSkill = (name) => onChange(selected.filter((s) => s.name !== name));

  const setLevel = (name, level) =>
    onChange(selected.map((s) => (s.name === name ? { ...s, level } : s)));

  const popular = skillCatalog.filter((s) => popularSkills.includes(s.name));
  const popularSelected = popular.filter((p) => selected.some((s) => s.name === p.name));

  return (
    <div className="mt-6">
      {description && <p className="text-sm text-app-muted">{description}</p>}

      {/* Search */}
      <div className="relative mt-5">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-app-muted">
          <Search className="size-[18px]" />
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search skills — try “React” or “Spanish”"
          className="w-full rounded-xl border bg-[var(--surface)] py-3 pl-11 pr-4 text-sm outline-none transition-all duration-200 placeholder:text-app-muted/60 focus:border-accent-indigo/50 focus:ring-2 focus:ring-accent-indigo/20"
        />

        <AnimatePresence>
          {open && query.trim() && (
            <motion.div
              initial={{ opacity: 0, y: -6, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -6, height: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 top-[calc(100%+6px)] z-20 overflow-hidden rounded-2xl glass shadow-card"
            >
              <div className="max-h-56 overflow-auto p-2">
                {addable.length > 0 ? (
                  addable.map((skill) => (
                    <button
                      key={skill.name}
                      type="button"
                      onMouseDown={() => addSkill(skill)}
                      className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors duration-150 hover:bg-accent-indigo/10"
                    >
                      <span>
                        <span className="block text-sm font-medium">{skill.name}</span>
                        <span className="block text-[11px] text-app-muted">{skill.category}</span>
                      </span>
                      <span className="grid size-7 place-items-center rounded-full border border-accent-indigo/30 text-accent-indigo">
                        <Plus className="size-4" />
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="px-3.5 py-4 text-sm text-app-muted">
                    No skill found — try a different search.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick picks */}
      <div className="mt-6">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-app-muted">
          <Sparkles className="size-3.5 text-accent-indigo" />
          Popular picks
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {popular.map((skill) => {
            const isSelected = selected.some((s) => s.name === skill.name);
            return (
              <button
                key={skill.name}
                type="button"
                onClick={() => (isSelected ? removeSkill(skill.name) : addSkill(skill))}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-all duration-300',
                  isSelected
                    ? 'border-accent-emerald/40 bg-accent-emerald/10 text-accent-emerald'
                    : 'bg-[var(--surface)] text-app-muted hover:border-accent-indigo/40 hover:text-app-text'
                )}
              >
                {isSelected ? (
                  <X className="size-3" />
                ) : (
                  <Plus className="size-3 text-app-muted" />
                )}
                {skill.name}
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-[11px] text-app-muted">
          {popularSelected.length} of your quick picks selected.
        </p>
      </div>

      {/* Selected list */}
      <div className="mt-7 space-y-3">
        <p className="flex items-center justify-between text-xs font-semibold text-muted">
          <span>Selected skills</span>
          <span className={cn('font-medium', selected.length > 0 ? 'text-accent-indigo' : 'text-app-muted')}>
            {selected.length} chosen
          </span>
        </p>

        <AnimatePresence>
          {selected.length > 0 &&
            selected.map((skill) => (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25 }}
                className="rounded-xl border bg-[var(--surface)] p-3.5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-indigo/10 text-[10px] font-bold text-accent-indigo">
                      {skill.category.slice(0, 3).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{skill.name}</p>
                      <p className="text-[11px] text-app-muted">{skill.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSkill(skill.name)}
                      aria-label={`Remove ${skill.name}`}
                      className="ml-auto grid size-7 shrink-0 place-items-center rounded-full text-app-muted transition-colors hover:bg-accent-rose/10 hover:text-accent-rose"
                    >
                      <X className="size-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 sm:justify-end">
                    {skillProficiency.map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setLevel(skill.name, level)}
                        className={cn(
                          'rounded-full px-2.5 py-1 text-[11px] font-medium transition-all duration-200',
                          skill.level === level
                            ? 'bg-gradient-to-r from-accent-indigo to-accent-cyan text-white shadow-glow-sm'
                            : 'bg-[var(--surface-2)] text-app-muted hover:text-app-text'
                        )}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
        </AnimatePresence>

        {selected.length === 0 && (
          <div className="rounded-2xl border border-dashed p-8 text-center">
            <p className="text-sm font-medium">No skills added yet</p>
            <p className="mx-auto mt-1 max-w-xs text-xs text-app-muted">
              Search above or tap a popular pick to add your first skill.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}