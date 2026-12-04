import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GraduationCap, Pencil, Trash2 } from 'lucide-react';
import {
  CATEGORY_GRADIENTS,
  CATEGORY_ICONS,
  LEVEL_BARS,
  LEVEL_STYLES,
} from '../../data/skillMeta.js';
import { formatDate } from '../../data/verifications.js';
import VerifiedBadge from '../verifications/VerifiedBadge.jsx';
import { cn } from '../../utils/cn.js';

export default function SkillCard({ skill, mode, index, onEdit, onDelete, verification }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const Icon = CATEGORY_ICONS[skill.category] ?? GraduationCap;
  const gradient = CATEGORY_GRADIENTS[skill.category] ?? 'from-indigo-500 to-cyan-500';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border bg-[var(--surface)] p-5 shadow-card transition-shadow duration-300 hover:shadow-glow"
    >
      <div className="pointer-events-none absolute -right-10 -top-10 size-28 rounded-full bg-gradient-to-br opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg', gradient)}>
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{skill.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-app-muted">
              <span className="truncate">{skill.category}</span>
              {mode === 'teach' && skill.students > 0 && (
                <span className="flex shrink-0 items-center gap-0.5 text-accent-cyan">
                  <GraduationCap className="size-3" />
                  {skill.students}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={`Edit ${skill.name}`}
            onClick={() => onEdit(skill)}
            className="grid size-8 place-items-center rounded-lg text-app-muted transition-colors hover:bg-accent-indigo/10 hover:text-accent-indigo"
          >
            <Pencil className="size-4" />
          </button>
          <button
            type="button"
            aria-label={`Delete ${skill.name}`}
            onClick={() => {
              if (!confirmDelete) return setConfirmDelete(true);
              onDelete(skill);
            }}
            onBlur={() => setConfirmDelete(false)}
            className={cn(
              'grid size-8 place-items-center rounded-lg transition-colors duration-200',
              confirmDelete
                ? 'bg-accent-rose/15 text-accent-rose'
                : 'text-app-muted hover:bg-accent-rose/10 hover:text-accent-rose'
            )}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              'rounded-full border px-2.5 py-1 text-[11px] font-semibold',
              LEVEL_STYLES[skill.level] ?? 'border-[var(--border)] text-app-muted'
            )}
          >
            {skill.level}
          </span>
          {verification && <VerifiedBadge level={verification.level} size="sm" />}
        </div>
        <AnimatePresence>
          {confirmDelete && (
            <motion.span
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              className="text-[11px] font-semibold text-accent-rose"
            >
              Tap again to remove
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-3.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-app-muted">{mode === 'teach' ? 'Mastery' : 'Goal progress'}</span>
          <span className="font-bold text-app-text">{skill.progress}%</span>
        </div>
        <div className="mt-1.5 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-2)]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${skill.progress}%` }}
              transition={{ delay: 0.3 + index * 0.05, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className={cn('h-full rounded-full bg-gradient-to-r', LEVEL_BARS[skill.level] ?? 'from-accent-indigo to-accent-cyan')}
            />
          </div>
        </div>
        {verification && (
          <p className="mt-2 text-[10px] font-medium text-app-muted">
            <span className="font-bold text-accent-emerald">{verification.score}/100 verified</span>
            {verification.verifiedAt ? ` · ${formatDate(verification.verifiedAt)}` : ''}
          </p>
        )}
      </div>
    </motion.div>
  );
}