import { useState } from 'react';
import { motion } from 'framer-motion';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import SkillSelect from '../skills/SkillSelect.jsx';
import { CATEGORIES, LEVELS } from '../../data/skillMeta.js';
import { TIME_SLOTS } from '../../data/onboarding.js';
import { cn } from '../../utils/cn.js';

const emptyFilters = { skill: '', category: '', level: '', minPct: 0, slot: '' };

export default function MatchFilters({ filters, onChange, onReset, resultCount }) {
  const [open, setOpen] = useState(false);

  const activeCount = Object.values(filters).filter((v) => v !== '' && v !== 0).length;

  const set = (key) => (value) => onChange({ ...filters, [key]: value });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-[4.5rem] z-20 rounded-3xl border bg-[var(--surface)]/85 shadow-card backdrop-blur-xl"
    >
      {/* Mobile toggle */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-5 py-4 sm:px-6 lg:hidden"
      >
        <span className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-accent-indigo/10 text-accent-indigo">
            <SlidersHorizontal className="size-5" />
          </span>
          <span className="text-sm font-bold">Filters</span>
          {activeCount > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-gradient-to-br from-accent-indigo to-accent-cyan text-[10px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="text-app-muted">
          <Filter className="size-4" />
        </motion.span>
      </button>

      {/* Controls */}
      <div className={cn('overflow-hidden border-t px-5 pb-5 pt-4 sm:px-6 lg:block lg:border-t-0 lg:px-6 lg:pt-4', !open && 'hidden')}>
        <div className="hidden items-center justify-between lg:flex">
          <span className="flex items-center gap-2 text-sm font-bold">
            <SlidersHorizontal className="size-4 text-accent-indigo" />
            Filters
            {activeCount > 0 && (
              <span className="rounded-full glass px-2 py-0.5 text-[11px] font-bold text-accent-indigo">
                {activeCount} active
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={onReset}
            className={cn(
              'inline-flex items-center gap-1 text-xs font-semibold transition-colors',
              activeCount > 0 ? 'text-accent-rose hover:text-accent-rose/70' : 'text-app-muted'
            )}
          >
            <X className="size-3.5" />
            Reset all
          </button>
        </div>

        <div className="mt-4 grid gap-4 lg:mt-5 lg:grid-cols-12">
          {/* Skill search */}
          <div className="lg:col-span-3">
            <FieldLabel label="Skill" />
            <div className="flex items-center gap-2.5 rounded-xl border bg-[var(--surface)] px-3.5 py-2.5 transition-colors focus-within:border-accent-indigo/50">
              <Search className="size-4 shrink-0 text-app-muted" />
              <input
                type="text"
                value={filters.skill}
                onChange={(e) => onChange({ ...filters, skill: e.target.value })}
                placeholder="React, Java…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-app-muted/60"
              />
              {filters.skill && (
                <button type="button" onClick={() => onChange({ ...filters, skill: '' })} className="text-app-muted hover:text-accent-rose">
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Category */}
          <div className="lg:col-span-2">
            <FieldLabel label="Category" />
            <SkillSelect value={filters.category} onChange={set('category')} options={CATEGORIES} />
          </div>

          {/* Experience */}
          <div className="lg:col-span-2">
            <FieldLabel label="Experience" />
            <SkillSelect value={filters.level} onChange={set('level')} options={LEVELS} />
          </div>

          {/* Match % */}
          <div className="lg:col-span-3">
            <div className="mb-2 flex items-center justify-between">
              <FieldLabel label="Match %" className="mb-0" />
              <span className="rounded-full glass px-2.5 py-0.5 text-[11px] font-bold text-accent-indigo">
                {filters.minPct > 0 ? `${filters.minPct}%+` : 'Any'}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={filters.minPct}
              onChange={(e) => onChange({ ...filters, minPct: Number(e.target.value) })}
              aria-label="Minimum match percentage"
              className="mt-3 w-full cursor-pointer accent-[#6366F1]"
            />
            <div className="mt-1 flex justify-between text-[10px] text-app-muted">
              <span>Any</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Availability */}
          <div className="lg:col-span-2">
            <FieldLabel label="Availability" />
            <SkillSelect value={filters.slot} onChange={set('slot')} options={TIME_SLOTS.map((s) => s.label)} />
          </div>
        </div>

        {/* Mobile reset */}
        <div className="mt-4 flex items-center justify-between lg:hidden">
          <p className="text-xs text-app-muted">
            <span className="font-bold text-accent-indigo">{resultCount}</span> matches found
          </p>
          <button
            type="button"
            onClick={onReset}
            className={cn(
              'inline-flex items-center gap-1 text-xs font-semibold',
              activeCount > 0 ? 'text-accent-rose' : 'text-app-muted'
            )}
          >
            <X className="size-3.5" />
            Reset all
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function FieldLabel({ label, className }) {
  return <p className={cn('mb-2 text-sm font-medium', className)}>{label}</p>;
}