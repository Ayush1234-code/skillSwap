import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Loader2, Radar } from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell.jsx';
import MatchFilters from '../components/matches/MatchFilters.jsx';
import MatchCard from '../components/matches/MatchCard.jsx';
import SessionBookingModal from '../components/sessions/SessionBookingModal.jsx';
import { fetchMatches } from '../lib/matches.js';
import { sendConnectRequest } from '../lib/notifications.js';
import { useSocket } from '../lib/socket.jsx';
import { skillCatalog } from '../data/skills.js';
import { TIME_SLOTS, WEEKDAYS } from '../data/onboarding.js';
import { getInitials } from '../components/messages/time.js';

const skillCategoryMap = Object.fromEntries(skillCatalog.map((s) => [s.name, s.category]));

const emptyFilters = { skill: '', category: '', level: '', minPct: 0, slot: '' };

const slotIdFromLabel = (label) => TIME_SLOTS.find((s) => s.label === label)?.id ?? '';

const names = (skills = []) => skills.map((s) => s?.name).filter(Boolean);

function toCardShape(m, onlineUsers) {
  const user = m.user;
  const teaches = names(user.skillsToTeach);
  const wants = names(user.skillsToLearn);
  const mutual = [...(m.matchedSkills?.theyCanTeachYou ?? []), ...(m.matchedSkills?.youCanTeachThem ?? [])].filter(
    (v, i, arr) => arr.indexOf(v) === i
  );
  const days = user.availability?.days ?? [];
  const range = days.length ? days.map((d) => WEEKDAYS[d]?.short).filter(Boolean).join(' · ') : '';

  return {
    id: user.id,
    name: user.name,
    role: user.careerGoal?.label || (teaches.length ? 'Skill Swapper' : 'Member'),
    bio: user.bio ?? '',
    location: user.location ?? '',
    timezone: '',
    avatar: { gradient: 'from-indigo-500 to-cyan-500', initials: getInitials(user.name) || 'U' },
    online: onlineUsers.has(String(user.id)),
    matchPct: m.matchScore,
    level: user.experienceLevel,
    teaches,
    wants,
    mutual,
    availability: { days, slots: user.availability?.slots ?? [], range },
    why:
      (m.reasons ?? []).join(' ') ||
      (mutual.length ? `Shared skills: ${mutual.join(', ')}.` : 'Potential skill swap partner.'),
    profilePicture: user.profilePicture ?? '',
    matchedSkills: m.matchedSkills,
    breakdown: m.breakdown,
  };
}

export default function Matches() {
  const { onlineUsers } = useSocket() ?? {};
  const [filters, setFilters] = useState(emptyFilters);
  const [bookingFor, setBookingFor] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleConnect = async (match) => {
    try {
      await sendConnectRequest(match.id);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchMatches(50)
      .then((res) => {
        if (active) setMatches(res.data ?? []);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const derived = useMemo(() => matches.map((m) => toCardShape(m, onlineUsers)), [matches, onlineUsers]);

  const results = useMemo(() => {
    const skillQ = filters.skill.trim().toLowerCase();
    const slotId = slotIdFromLabel(filters.slot);

    const filtered = derived.filter((user) => {
      if (filters.minPct > 0 && user.matchPct < filters.minPct) return false;
      if (filters.level && user.level !== filters.level) return false;
      if (slotId && !user.availability.slots.includes(slotId)) return false;

      const allSkills = [...user.teaches, ...user.wants, ...user.mutual];
      if (skillQ && !allSkills.some((s) => s.toLowerCase().includes(skillQ))) return false;

      if (filters.category) {
        const userCategories = new Set(allSkills.map((s) => skillCategoryMap[s]).filter(Boolean));
        if (!userCategories.has(filters.category)) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => b.matchPct - a.matchPct);
  }, [derived, filters]);

  const topUser = results[0];

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-app-muted">Smart matching engine</p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Discover <span className="text-gradient">Matches</span>
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-app-muted">
              Hand-picked by the AI using your skills, goals and availability. Every score is computed live — the higher, the smoother the swap.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border bg-[var(--surface)] px-4 py-2.5 shadow-card">
            <span className="grid size-8 place-items-center rounded-xl bg-accent-indigo/10 text-accent-indigo">
              <Compass className="size-4" />
            </span>
            <span>
              <span className="block font-display text-sm font-bold leading-tight">{derived.length}</span>
              <span className="block text-[10px] uppercase tracking-wider text-app-muted">available now</span>
            </span>
          </div>
        </motion.div>

        {/* Filters */}
        <MatchFilters
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(emptyFilters)}
          resultCount={loading ? 0 : results.length}
        />

        {/* Results header */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-app-muted">
            <span className="font-display text-lg font-bold text-app-text">{results.length}</span> matches
            {filters.minPct > 0 && <span className="text-app-muted"> · {filters.minPct}% or higher</span>}
          </p>
          {topUser && (
            <p className="hidden items-center gap-1.5 text-xs text-app-muted sm:flex">
              <Radar className="size-3.5 text-accent-cyan" />
              Re-ranked by {topUser.name.split(' ')[0]}’s overlap first
            </p>
          )}
        </div>

        {/* Cards */}
        {loading ? (
          <div className="grid place-items-center rounded-3xl border py-20">
            <Loader2 className="size-6 animate-spin text-accent-indigo" />
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-dashed p-14 text-center">
            <p className="font-display text-lg font-bold text-accent-rose">Could not load matches</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-app-muted">{error}</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {results.length > 0 ? (
              <motion.div layout className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
                {results.map((user, i) => (
                  <MatchCard key={user.id} match={user} index={i} onBook={setBookingFor} onConnect={handleConnect} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="no-results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="rounded-3xl border border-dashed p-14 text-center"
              >
                <p className="font-display text-lg font-bold">No matches found</p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-app-muted">
                  {derived.length === 0
                    ? 'Complete your profile skills so the engine can score potential partners.'
                    : 'Tighten or drop a filter to widen the pool — the AI re-scores instantly as you adjust.'}
                </p>
                <button
                  type="button"
                  onClick={() => setFilters(emptyFilters)}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5"
                >
                  Reset all filters
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      <SessionBookingModal
        open={Boolean(bookingFor)}
        onClose={() => setBookingFor(null)}
        peer={bookingFor}
        defaultSkill={bookingFor?.mutual?.[0] ?? ''}
        onSuccess={() => setBookingFor(null)}
      />
    </DashboardShell>
  );
}