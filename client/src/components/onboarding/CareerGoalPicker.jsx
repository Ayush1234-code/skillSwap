import { motion } from 'framer-motion';
import { Check, PenLine } from 'lucide-react';
import { careerGoals } from '../../data/onboarding.js';
import { cn } from '../../utils/cn.js';

export default function CareerGoalPicker({ value, onChange }) {
  const isCustom = value?.id === 'custom';

  const select = (id, label) => onChange({ id, label, custom: id === 'custom' });

  const customValue = isCustom ? value.label : '';

  const handleCustom = (text) => {
    if (!isCustom) select('custom', text);
    else onChange({ ...value, label: text });
  };

  return (
    <div className="mt-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {careerGoals.map((goal, i) => {
          const selected = value?.id === goal.id;
          return (
            <motion.button
              key={goal.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => select(goal.id, goal.label)}
              aria-pressed={selected}
              className={cn(
                'relative w-full rounded-2xl border p-5 text-left transition-all duration-300',
                selected
                  ? 'border-accent-indigo/60 bg-accent-indigo/[0.08] ring-2 ring-accent-indigo/20 shadow-glow-sm'
                  : 'bg-[var(--surface)] hover:-translate-y-0.5 hover:border-accent-indigo/35'
              )}
            >
              {selected && (
                <motion.span
                  layout="position"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className="absolute right-4 top-4 grid size-6 place-items-center rounded-full bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm"
                >
                  <Check className="size-3.5" strokeWidth={3} />
                </motion.span>
              )}
              <span
                className={cn(
                  'grid size-11 place-items-center rounded-xl transition-all duration-300',
                  selected
                    ? 'bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm'
                    : 'bg-accent-indigo/10 text-accent-indigo'
                )}
              >
                <goal.icon className="size-5" />
              </span>
              <p className="mt-4 pr-5 text-sm font-semibold leading-snug">{goal.label}</p>
            </motion.button>
          );
        })}

        {/* Custom goal */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: careerGoals.length * 0.06, duration: 0.4 }}
          className={cn(
            'rounded-2xl border p-5 transition-all duration-300',
            isCustom
              ? 'border-accent-indigo/60 bg-accent-indigo/[0.08] ring-2 ring-accent-indigo/20 shadow-glow-sm'
              : 'bg-[var(--surface)] sm:col-span-1'
          )}
        >
          <button
            type="button"
            onClick={() => select('custom', customValue)}
            className="flex w-full items-center gap-3 text-left"
          >
            <span
              className={cn(
                'grid size-11 place-items-center rounded-xl transition-all duration-300',
                isCustom
                  ? 'bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm'
                  : 'bg-accent-indigo/10 text-accent-indigo'
              )}
            >
              <PenLine className="size-5" />
            </span>
            <span className="text-sm font-semibold">Something else</span>
          </button>

          {isCustom && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden">
              <input
                type="text"
                value={customValue}
                onChange={(e) => handleCustom(e.target.value)}
                placeholder="Type your goal…"
                autoFocus
                className="mt-4 w-full rounded-xl border bg-[var(--surface)] px-4 py-2.5 text-sm outline-none transition-all focus:border-accent-indigo/50 focus:ring-2 focus:ring-accent-indigo/20"
              />
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}