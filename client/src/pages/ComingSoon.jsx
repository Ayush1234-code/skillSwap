import { motion } from 'framer-motion';
import { Construction, Sparkles } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import DashboardShell from '../components/dashboard/DashboardShell.jsx';
import { NAV_ITEMS } from '../data/dashboard.js';

export default function ComingSoon() {
  const { pathname } = useLocation();
  const item = NAV_ITEMS.find(
    (i) => pathname === i.to || pathname.startsWith(i.to + '/')
  );

  const Icon = item?.icon ?? Construction;
  const label = item?.label ?? 'This section';

  return (
    <DashboardShell>
      <div className="flex min-h-[60vh] items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-xl overflow-hidden rounded-3xl border bg-[var(--surface)] px-8 py-14 text-center shadow-card"
        >
          <div className="pointer-events-none absolute -top-16 left-1/2 h-40 w-80 -translate-x-1/2 rounded-full bg-accent-indigo/15 blur-[80px]" />

          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.15 }}
            className="mx-auto grid size-20 place-items-center rounded-3xl bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm"
          >
            <Icon className="size-9" />
          </motion.span>

          <p className="mt-6 inline-flex items-center gap-1.5 rounded-full glass px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-app-muted">
            <Sparkles className="size-3.5 text-accent-indigo" />
            Coming soon
          </p>

          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight">{label}</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-app-muted">
            This workspace is being crafted in the next phase of the SkillSwap AI build. The AI is
            already prepping your data so everything feels instant when it lands.
          </p>

          <div className="mx-auto mt-7 h-1.5 max-w-xs overflow-hidden rounded-full bg-[var(--surface-2)]">
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: '68%' }}
              transition={{ delay: 0.4, duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan"
            />
          </div>
          <p className="mt-2.5 text-[11px] text-app-muted">AI roadmap · ~68% synced</p>
        </motion.div>
      </div>
    </DashboardShell>
  );
}