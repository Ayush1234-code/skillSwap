import { motion } from 'framer-motion';
import { Lightbulb, Plus, Sparkles, TrendingUp } from 'lucide-react';
import { CATEGORY_GRADIENTS, CATEGORY_ICONS } from '../../data/skillMeta.js';
import { cn } from '../../utils/cn.js';

export default function SuggestedSkills({ suggestions, onAdd }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-3xl border bg-gradient-to-br from-accent-indigo/[0.06] via-[var(--surface)] to-accent-cyan/[0.06] p-6 shadow-card sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm">
            <Sparkles className="size-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight">Suggested by AI</h2>
            <p className="text-xs text-app-muted">
              Trending skills that match your goals — one tap to add.
            </p>
          </div>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full glass px-3 py-1.5 text-[11px] font-semibold text-app-muted sm:inline-flex">
          <Lightbulb className="size-3.5 text-accent-amber" />
          Refreshed today
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {suggestions.map((s, i) => {
          const Icon = CATEGORY_ICONS[s.category] ?? Plus;
          const gradient = CATEGORY_GRADIENTS[s.category] ?? 'from-indigo-500 to-cyan-500';
          return (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -4 }}
              className="group flex flex-col rounded-2xl border bg-[var(--surface)] p-4 transition-shadow duration-300 hover:shadow-glow"
            >
              <div className="flex items-start justify-between gap-2">
                <span className={cn('grid size-10 place-items-center rounded-xl bg-gradient-to-br text-white shadow-lg', gradient)}>
                  <Icon className="size-5" />
                </span>
                <span className="flex items-center gap-0.5 rounded-full bg-accent-emerald/10 px-2 py-0.5 text-[10px] font-bold text-accent-emerald">
                  <TrendingUp className="size-3" />
                  {s.matches} matches
                </span>
              </div>

              <p className="mt-3 text-sm font-bold">{s.name}</p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-app-muted">
                {s.category}
              </p>
              <p className="mt-2 flex-1 text-[11px] leading-relaxed text-app-muted">{s.reason}</p>

              <button
                type="button"
                onClick={() => onAdd(s)}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-accent-indigo/30 py-2 text-xs font-semibold text-accent-indigo transition-all duration-300 hover:bg-accent-indigo/10"
              >
                <Plus className="size-3.5" />
                Add to my skills
              </button>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}