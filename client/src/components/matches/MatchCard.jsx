import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, BookOpen, CalendarClock, Check, Clock3, MapPin, PenTool, Sparkles, UserPlus, Users } from 'lucide-react';
import Button from '../ui/Button.jsx';
import MatchScoreRing from './MatchScoreRing.jsx';
import { TIME_SLOTS } from '../../data/onboarding.js';
import { LEVEL_STYLES } from '../../data/skillMeta.js';
import { cn } from '../../utils/cn.js';

const slotLabel = (id) => TIME_SLOTS.find((s) => s.id === id)?.label ?? id;

export default function MatchCard({ match, index, onBook, onConnect }) {
  const [connected, setConnected] = useState(false);
  const [saved, setSaved] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);

  const slotChips = match.availability.slots.map(slotLabel);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border bg-[var(--surface)] p-6 shadow-card transition-all duration-300 hover:border-accent-indigo/30 hover:shadow-glow sm:p-7"
    >
      <div className="pointer-events-none absolute -right-14 -top-14 size-40 rounded-full bg-gradient-to-br opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4">
          {match.profilePicture ? (
            <img
              src={match.profilePicture}
              alt={match.name}
              className="size-16 shrink-0 rounded-2xl object-cover shadow-lg"
            />
          ) : (
            <span
              className={cn(
                'grid size-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br font-display text-lg font-bold text-white shadow-lg',
                match.avatar.gradient
              )}
            >
              {match.avatar.initials}
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate font-display text-base font-bold tracking-tight">{match.name}</h3>
              <span className={cn('size-2.5 shrink-0 rounded-full', match.online ? 'bg-accent-emerald' : 'bg-app-muted/40')} />
            </div>
            <p className="truncate text-xs text-app-muted">{match.role}</p>
            <p className="mt-1 flex items-center gap-1 text-[11px] text-app-muted">
              <MapPin className="size-3" />
              {match.location}
              {match.timezone ? ` · ${match.timezone}` : ''}
            </p>
          </div>
        </div>
        <MatchScoreRing pct={match.matchPct} />
      </div>

      {/* Bio */}
      <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-app-muted">{match.bio}</p>

      {/* Experience + availability chips */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <span className={cn('rounded-full border px-2.5 py-1 text-[11px] font-semibold', LEVEL_STYLES[match.level] ?? 'border-[var(--border)] text-app-muted')}>
          {match.level}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border bg-[var(--surface-2)]/60 px-2.5 py-1 text-[11px] font-medium text-app-muted">
          <Clock3 className="size-3" />
          {match.availability.range}
        </span>
        {slotChips.map((s) => (
          <span key={s} className="rounded-full border bg-[var(--surface-2)]/60 px-2.5 py-1 text-[11px] font-medium text-app-muted">
            {s}
          </span>
        ))}
      </div>

      {/* Mutual skills */}
      <AnimatePresence>
        {match.mutual.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-4 rounded-2xl border border-accent-indigo/20 bg-accent-indigo/[0.06] p-3.5">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-accent-indigo">
                <Users className="size-3.5" />
                Mutual skills
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {match.mutual.map((skill) => (
                  <span key={skill} className="rounded-full border border-accent-indigo/30 bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-accent-indigo">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Teach / Want */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-[var(--surface-2)]/50 p-3.5">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-accent-cyan">
            <PenTool className="size-3.5" />
            Can teach
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {match.teaches.map((s) => (
              <span key={s} className="rounded-full border border-accent-cyan/25 bg-accent-cyan/10 px-2.5 py-1 text-[11px] font-medium text-accent-cyan">
                {s}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-[var(--surface-2)]/50 p-3.5">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-accent-indigo">
            <BookOpen className="size-3.5" />
            Wants to learn
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {match.wants.map((s) => (
              <span key={s} className="rounded-full border border-accent-indigo/25 bg-accent-indigo/10 px-2.5 py-1 text-[11px] font-medium text-accent-indigo">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Why this match */}
      <button
        type="button"
        onClick={() => setWhyOpen((o) => !o)}
        className="mt-4 flex items-center justify-between rounded-2xl border border-accent-amber/25 bg-accent-amber/[0.07] px-4 py-3 text-left transition-colors duration-300 hover:border-accent-amber/40"
      >
        <span className="flex items-center gap-2 text-xs font-bold text-accent-amber">
          <Sparkles className="size-4" />
          Why this match?
        </span>
        <motion.span animate={{ rotate: whyOpen ? 180 : 0 }} transition={{ duration: 0.3 }} className="text-accent-amber">
          <ChevronDownIcon />
        </motion.span>
      </button>
      <AnimatePresence>
        {whyOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="relative mt-2 overflow-hidden rounded-2xl border bg-gradient-to-br from-accent-indigo/[0.08] via-[var(--surface)] to-accent-amber/[0.08] p-4">
              <p className="flex items-start gap-2.5 text-[13px] leading-relaxed">
                <Sparkles className="mt-0.5 size-4 shrink-0 text-accent-indigo" />
                <span>{match.why}</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="mt-6 flex items-center gap-2.5">
        <Button to={`/profile/${match.id}`} variant="outline" size="md" className="flex-1 !text-xs">
          View Profile
        </Button>
        {onBook ? (
          <Button size="md" className="flex-1 !text-xs" onClick={() => onBook(match)}>
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="size-4" />
              Schedule Session
            </span>
          </Button>
        ) : (
          <Button
            size="md"
            className="flex-1 !text-xs"
            onClick={() => {
              if (!connected && onConnect) onConnect(match);
              setConnected(true);
            }}
          >
            {connected ? (
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-4" />
                Connected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <UserPlus className="size-4" />
                Connect
              </span>
            )}
          </Button>
        )}
        <button
          type="button"
          aria-label={saved ? 'Unsave match' : 'Save match'}
          onClick={() => setSaved((s) => !s)}
          className={cn(
            'grid size-11 shrink-0 place-items-center rounded-full border transition-all duration-300',
            saved
              ? 'border-accent-amber/40 bg-accent-amber/15 text-accent-amber'
              : 'text-app-muted hover:border-accent-amber/40 hover:text-accent-amber'
          )}
        >
          <Bookmark className={cn('size-5', saved && 'fill-current')} />
        </button>
      </div>
    </motion.article>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}