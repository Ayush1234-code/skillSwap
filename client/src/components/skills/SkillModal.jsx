import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, PenTool, Trash2, X } from 'lucide-react';
import Button from '../ui/Button.jsx';
import SkillNameField from './SkillNameField.jsx';
import SkillSelect from './SkillSelect.jsx';
import { CATEGORIES, LEVELS, LEVEL_RANK } from '../../data/skillMeta.js';
import { cn } from '../../utils/cn.js';

export default function SkillModal({ open, mode = 'teach', skill, initialSuggestion, onClose, onSave, onDelete }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('Intermediate');
  const [progress, setProgress] = useState(60);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isEditing = Boolean(skill);
  const label = mode === 'teach' ? 'you can teach' : 'you want to learn';
  const TypeIcon = mode === 'teach' ? PenTool : BookOpen;
  const levelBars = LEVELS.slice(0, LEVEL_RANK[level] + 1);

  useEffect(() => {
    if (!open) return;
    setConfirmDelete(false);
    setError('');
    if (skill) {
      setName(skill.name);
      setCategory(skill.category);
      setLevel(skill.level);
      setProgress(skill.progress);
    } else {
      setName(initialSuggestion?.name ?? '');
      setCategory(initialSuggestion?.category ?? '');
      setLevel('Intermediate');
      setProgress(60);
    }
  }, [open, skill, initialSuggestion]);

  const submit = () => {
    if (!name.trim()) return setError('Give your skill a name.');
    if (!category) return setError('Pick a category for this skill.');
    onSave({ name: name.trim(), category, level, progress });
  };

  const handleDelete = (event) => {
    event.stopPropagation();
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    onDelete?.(skill?.id);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border bg-[var(--surface)] shadow-glow"
          >
            <div className="pointer-events-none absolute -top-20 right-0 size-56 rounded-full bg-accent-indigo/12 blur-[80px]" />

            <div className="relative border-b p-6 pb-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm">
                    <TypeIcon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold tracking-tight">
                      {isEditing ? 'Edit skill' : `Add a skill ${label}`}
                    </h3>
                    <p className="text-xs text-app-muted">
                      {mode === 'teach'
                        ? 'Your best skills attract the strongest swaps.'
                        : 'Tell the AI what you want to grow next.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={onClose}
                  className="grid size-9 place-items-center rounded-xl text-app-muted transition-colors hover:bg-[var(--surface-2)] hover:text-app-text"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            <div className="relative max-h-[70vh] space-y-5 overflow-y-auto p-6">
              <div>
                <p className="mb-2 text-sm font-medium">Skill name</p>
                <SkillNameField
                  name={name}
                  category={category}
                  onNameChange={setName}
                  onCategoryChange={setCategory}
                />
              </div>

              <SkillSelect label="Category" value={category} onChange={setCategory} options={CATEGORIES} />

              <div>
                <p className="mb-2 text-sm font-medium">Proficiency level</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {LEVELS.map((lvl) => {
                    const active = level === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevel(lvl)}
                        aria-pressed={active}
                        className={cn(
                          'rounded-xl border py-2.5 text-xs font-semibold transition-all duration-300',
                          active
                            ? 'border-transparent bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm'
                            : 'bg-[var(--surface-2)] text-app-muted hover:text-app-text'
                        )}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">
                    {mode === 'teach' ? 'Mastery level' : 'Progress toward goal'}
                  </p>
                  <span className="inline-flex items-center gap-1.5 rounded-full glass px-3 py-1 text-xs">
                    <span className="flex gap-0.5">
                      {levelBars.map((l) => (
                        <span key={l} className="size-2 rounded-full bg-gradient-to-br from-accent-indigo to-accent-cyan" />
                      ))}
                    </span>
                    <span className="font-bold text-accent-indigo">{progress}%</span>
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  aria-label={mode === 'teach' ? 'Mastery level' : 'Progress toward goal'}
                  className="mt-4 w-full cursor-pointer accent-[#6366F1]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-app-muted">
                  <span>Just started</span>
                  <span>Halfway</span>
                  <span>{mode === 'teach' ? 'Mastered' : 'Goal reached'}</span>
                </div>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-1.5 text-xs text-accent-rose"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="relative flex items-center gap-3 border-t p-6">
              {isEditing && onDelete && (
                <Button
                  type="button"
                  variant={confirmDelete ? 'outline' : 'ghost'}
                  size="lg"
                  onClick={handleDelete}
                  className="!text-accent-rose border-accent-rose/30 hover:!bg-accent-rose/10"
                >
                  <Trash2 className="size-4" />
                  {confirmDelete ? 'Confirm delete?' : ''}
                </Button>
              )}
              <Button type="button" variant="ghost" size="lg" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button type="button" size="lg" className="flex-1" onClick={submit}>
                {isEditing ? 'Save changes' : `Add to ${mode === 'teach' ? 'teach' : 'learning'}`}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}