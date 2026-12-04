import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Award, CalendarClock, UserPlus, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const TYPE_META = {
  connection: {
    icon: UserPlus,
    tile: 'bg-accent-indigo/10 text-accent-indigo',
    ring: 'ring-accent-indigo/20',
    label: 'Connection',
  },
  session: {
    icon: CalendarClock,
    tile: 'bg-accent-cyan/10 text-accent-cyan',
    ring: 'ring-accent-cyan/20',
    label: 'Session',
  },
  achievement: {
    icon: Award,
    tile: 'bg-accent-amber/10 text-accent-amber',
    ring: 'ring-accent-amber/20',
    label: 'Achievement',
  },
};

export default function RecentActivity({ activity, index }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 + index * 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-app-muted">Recent activity</p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight">What's been happening</h2>
        </div>
        <Link to="/achievements" className="text-xs font-semibold text-accent-indigo transition-colors hover:text-accent-indigo/70">
          View all →
        </Link>
      </div>

      <div className="mt-5 rounded-3xl border bg-[var(--surface)] p-4 shadow-card sm:p-6">
        {activity.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-10 text-center">
            <p className="font-display text-base font-bold">Nothing here yet</p>
            <p className="mx-auto mt-1.5 max-w-sm text-xs text-app-muted">
              Your connections, completed sessions and earned badges will show up here as you swap skills.
            </p>
          </div>
        ) : (
          <div className="relative">
            <span className="absolute bottom-6 left-[21px] top-6 w-px bg-gradient-to-b from-accent-indigo/30 via-accent-cyan/20 to-transparent" />
          <ul className="space-y-1">
            {activity.map((item) => {
              const meta = TYPE_META[item.type];
              const Icon = meta.icon;
              return (
                <li key={item.id}>
                  <motion.div
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="group relative flex items-start gap-4 rounded-2xl p-3 transition-colors duration-300 hover:bg-[var(--surface-2)]/50 sm:items-center"
                  >
                    <span
                      className={cn(
                        'relative z-10 grid size-11 shrink-0 place-items-center rounded-2xl ring-4 ring-[var(--surface)]',
                        meta.tile
                      )}
                    >
                      <Icon className="size-5" />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{item.title}</p>
                        <p className="mt-0.5 truncate text-xs text-app-muted">{item.detail}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5 pt-1 sm:pt-0">
                        <span className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold text-app-muted">
                          {meta.label}
                        </span>
                        <span className="text-[11px] text-app-muted">{item.time}</span>
                      </div>
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-app-muted opacity-0 transition-opacity group-hover:opacity-100" />
                  </motion.div>
                </li>
              );
            })}
          </ul>
        </div>
        )}
      </div>
    </motion.section>
  );
}