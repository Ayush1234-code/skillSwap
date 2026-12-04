import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, MapPin, UserPlus } from 'lucide-react';
import Button from '../ui/Button.jsx';
import { cn } from '../../utils/cn.js';

function MatchRing({ pct }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <div className="relative size-[74px] shrink-0">
      <svg viewBox="0 0 74 74" className="size-full -rotate-90">
        <circle cx="37" cy="37" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="6" />
        <motion.circle
          cx="37"
          cy="37"
          r={r}
          fill="none"
          stroke="url(#matchGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ delay: 0.5, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
        <defs>
          <linearGradient id="matchGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display text-base font-bold text-accent-indigo">
        {pct}%
      </span>
    </div>
  );
}

export default function SmartMatches({ matches, index }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 + index * 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-app-muted">
            Smart matches
          </p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight">People you'll love swapping with</h2>
        </div>
        <Button to="/matches" variant="ghost" size="sm" className="hidden sm:inline-flex">
          View all
          <ArrowRight className="size-3.5" />
        </Button>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {matches.length > 0 ? (
          matches.map((match) => <MatchCard key={match.id} match={match} />)
        ) : (
          <div className="rounded-3xl border border-dashed p-10 text-center lg:col-span-3">
            <p className="font-display text-base font-bold">No matches yet</p>
            <p className="mx-auto mt-1.5 max-w-sm text-xs text-app-muted">
              Add the skills you can teach and want to learn — the engine will score real people against
              them and surface the best fits here.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-end sm:hidden">
        <Button to="/matches" variant="ghost" size="sm">
          View all matches
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    </motion.section>
  );
}

function MatchCard({ match }) {
  const [connected, setConnected] = useState(false);

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className="group flex flex-col rounded-3xl border bg-[var(--surface)] p-6 shadow-card transition-shadow duration-300 hover:shadow-glow"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="relative">
            <span
              className={cn(
                'grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-sm font-bold text-white shadow-lg',
                match.avatar.gradient
              )}
            >
              {match.avatar.initials}
            </span>
            <span
              className={cn(
                'absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-[var(--surface)]',
                match.online ? 'bg-accent-emerald' : 'bg-app-muted'
              )}
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{match.name}</p>
            <p className="truncate text-xs text-app-muted">{match.role}</p>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-app-muted">
              <MapPin className="size-3" />
              {match.location}
            </p>
          </div>
        </div>
        <MatchRing pct={match.matchPct} />
      </div>

      <p className="mt-4 text-xs leading-relaxed text-app-muted">{match.summary}</p>

      <div className="mt-4 grid gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-accent-cyan">Can teach</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {match.teaches.map((s) => (
              <span key={s} className="rounded-full border border-accent-cyan/25 bg-accent-cyan/10 px-2.5 py-1 text-[11px] font-medium text-accent-cyan">
                {s}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-accent-indigo">Wants to learn</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {match.wants.map((s) => (
              <span key={s} className="rounded-full border border-accent-indigo/25 bg-accent-indigo/10 px-2.5 py-1 text-[11px] font-medium text-accent-indigo">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2.5 pt-1">
        <Button
          className="flex-1 !text-xs"
          size="md"
          onClick={() => setConnected(true)}
        >
          {connected ? (
            <>
              <Check className="size-4" />
              Connected
            </>
          ) : (
            <>
              <UserPlus className="size-4" />
              Connect
            </>
          )}
        </Button>
        <Button to={`/profile/${match.id}`} variant="outline" size="md" className="!text-xs px-4">
          View
        </Button>
      </div>
    </motion.div>
  );
}