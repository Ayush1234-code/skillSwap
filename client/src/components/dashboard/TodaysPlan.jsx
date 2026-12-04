import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, CalendarClock, Clock, Target, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn.js';

const itemMotion = {
  initial: { opacity: 0, y: 16 },
};

export default function TodaysPlan({ plan, index }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 + index * 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card sm:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-app-muted">Today's plan</p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight">Your day, curated</h2>
        </div>
        <span className="grid size-10 place-items-center rounded-xl bg-accent-indigo/10 text-accent-indigo">
          <CalendarClock className="size-5" />
        </span>
      </div>

      <div className="mt-5 space-y-3.5">
        <ThreeCard
          icon={Video}
          tint="indigo"
          tag="Upcoming session"
          title={plan.upcomingSession?.skill ?? 'Nothing scheduled'}
          content={
            plan.upcomingSession ? (
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-app-muted">
                <span>with {plan.upcomingSession.partner}</span>
                <span className="flex items-center gap-1">
                  <Clock className="size-3" />
                  {plan.upcomingSession.time}
                </span>
                <span>{plan.upcomingSession.duration}</span>
              </div>
            ) : (
              <span className="text-[11px] text-app-muted">Book a session to see it here</span>
            )
          }
          delay={0.35}
        />
        <ThreeCard
          icon={BookOpen}
          tint="cyan"
          tag="Learning task"
          title={plan.learningTask?.title ?? 'No learning tasks yet'}
          progress={plan.learningTask?.progress}
          content={
            plan.learningTask ? (
              <span className="text-[11px] text-app-muted">{plan.learningTask.minutes} · {plan.learningTask.skill}</span>
            ) : (
              <span className="text-[11px] text-app-muted">Add a skill you want to grow</span>
            )
          }
          delay={0.4}
        />
        <ThreeCard
          icon={Target}
          tint="violet"
          tag="Practice goal"
          title={plan.practiceGoal?.title ?? 'Start a practice goal'}
          progress={plan.practiceGoal?.progress}
          showCta
          content={
            <span className="text-[11px] text-app-muted">
              {plan.practiceGoal?.minutes ?? '0 min'} · {plan.practiceGoal?.skill ?? 'Your goal'}
            </span>
          }
          delay={0.45}
        />
      </div>

      <Link
        to="/sessions"
        className="mt-5 flex items-center justify-center gap-1.5 rounded-xl border border-dashed py-2.5 text-xs font-semibold text-app-muted transition-colors hover:border-accent-indigo/40 hover:text-accent-indigo"
      >
        Open full schedule
        <ArrowRight className="size-3.5" />
      </Link>
    </motion.section>
  );
}

function ThreeCard({ icon: Icon, tint, tag, title, content, progress, showCta, delay }) {
  const tintMap = {
    indigo: { chip: 'text-accent-indigo bg-accent-indigo/10', bar: 'from-accent-indigo to-accent-cyan' },
    cyan: { chip: 'text-accent-cyan bg-accent-cyan/10', bar: 'from-accent-cyan to-accent-emerald' },
    violet: { chip: 'text-accent-violet bg-accent-violet/10', bar: 'from-accent-violet to-accent-indigo' },
  };
  const t = tintMap[tint];

  return (
    <motion.div
      {...itemMotion}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="group flex items-center gap-4 rounded-2xl border bg-[var(--surface-2)]/40 p-4 transition-colors duration-300 hover:border-accent-indigo/30"
    >
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', t.chip, !tint && '')}>
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-app-muted">{tag}</p>
          {showCta && <span className="text-[10px] font-bold text-accent-violet">Mark done ↺</span>}
        </div>
        <p className="mt-0.5 truncate text-sm font-semibold">{title}</p>
        {content}
        {typeof progress === 'number' && (
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--surface-2)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ delay: delay + 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className={cn('h-full rounded-full bg-gradient-to-r', t.bar)}
              />
            </div>
            <span className="text-[10px] font-semibold text-app-muted">{progress}%</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}