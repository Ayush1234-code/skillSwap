import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BadgeCheck, BookOpen, Compass, Loader2, MapPin, PenTool, ShieldCheck } from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell.jsx';
import VerifiedBadge from '../components/verifications/VerifiedBadge.jsx';
import { fetchUserVerifications } from '../lib/verifications.js';
import { getAuthUser } from '../utils/auth.js';
import { dashboardUser } from '../data/dashboard.js';
import { DIFFICULTY_META, LEVEL_META, formatDate } from '../data/verifications.js';
import { cn } from '../utils/cn.js';

export default function Profile() {
  const me = useMemo(() => getAuthUser(), []);
  const userId = me?.id ?? me?._id ?? null;

  const [verified, setVerified] = useState([]);
  const [loading, setLoading] = useState(Boolean(userId));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!userId) return;
    let active = true;
    setLoading(true);
    fetchUserVerifications(userId)
      .then((data) => {
        if (active) setVerified(data ?? []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const name = me?.name ?? dashboardUser.name;
  const location = me?.location ?? dashboardUser.location;
  const bio = me?.bio ?? '';
  const experienceLevel = me?.experienceLevel ?? 'Intermediate';
  const teachCount = me?.skillsToTeach?.length ?? 0;
  const learnCount = me?.skillsToLearn?.length ?? 0;
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <DashboardShell>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-app-muted">Public profile</p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              My <span className="text-gradient">Profile</span>
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-app-muted">
              How matches see you — including the skills you have officially verified.
            </p>
          </div>
          {!userId && (
            <span className="flex items-center gap-1.5 rounded-2xl border bg-[var(--surface)] px-3.5 py-2 text-xs text-app-muted shadow-card">
              <ShieldCheck className="size-4 text-accent-emerald" />
              {verified.length} verified badge{verified.length === 1 ? '' : 's'}
            </span>
          )}
        </motion.div>

        {/* Identity card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card sm:p-7"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <span className="grid size-20 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-indigo-500 to-cyan-500 font-display text-2xl font-bold text-white shadow-glow">
              {initials || '?'}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-xl font-bold tracking-tight">{name}</h2>
                <span className={cn('rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', LEVEL_META[experienceLevel]?.badge)}>
                  {experienceLevel}
                </span>
              </div>
              {location && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-app-muted">
                  <MapPin className="size-3.5" />
                  {location}
                </p>
              )}
              <p className="mt-1.5 line-clamp-2 max-w-lg text-xs leading-relaxed text-app-muted">{bio || 'No bio yet.'}</p>
            </div>
            <div className="grid shrink-0 grid-cols-2 gap-2.5">
              <Stat icon={PenTool} value={teachCount} label="teaching" />
              <Stat icon={BookOpen} value={learnCount} label="learning" />
            </div>
          </div>
        </motion.div>

        {/* Verified skills */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-2xl bg-accent-emerald/15 text-accent-emerald">
                <BadgeCheck className="size-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold tracking-tight">Verified skills</h2>
                <p className="text-xs text-app-muted">
                  AI-graded proof of skill level — visible to every match.
                </p>
              </div>
            </div>
            <Link
              to="/verify"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 hover:shadow-indigo-500/45"
            >
              <Compass className="size-4" />
              Verify a skill
            </Link>
          </div>

          {loading ? (
            <div className="grid min-h-36 place-items-center">
              <Loader2 className="size-6 animate-spin text-accent-indigo" />
            </div>
          ) : error ? (
            <p className="mt-5 rounded-2xl border border-accent-rose/30 bg-accent-rose/10 px-4 py-3 text-sm text-accent-rose">{error}</p>
          ) : verified.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed p-10 text-center">
              <BadgeCheck className="mx-auto size-8 text-app-muted/50" />
              <p className="mt-3 text-sm font-semibold">No verified skills yet</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-app-muted">
                Complete a 5-minute AI-graded verification to earn an official badge on this profile.
              </p>
              <Link
                to="/verify"
                className="mt-5 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium text-app-muted transition-all hover:border-accent-indigo/40 hover:text-app-text"
              >
                Take a verification
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {verified.map((v, i) => {
                const meta = LEVEL_META[v.level] ?? LEVEL_META.Beginner;
                const diff = DIFFICULTY_META[v.difficulty];
                return (
                  <motion.div
                    key={v.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center gap-4 rounded-2xl border bg-[var(--surface-2)]/40 p-4"
                  >
                    <div
                      className="relative grid size-14 shrink-0 place-items-center rounded-2xl"
                      style={{ background: `conic-gradient(${meta.ring} ${v.score * 3.6}deg, var(--surface) 0deg)` }}
                    >
                      <span
                        className="absolute inset-[3px] grid place-items-center rounded-xl"
                        style={{ background: 'var(--surface)' }}
                      >
                        <span className="font-display text-sm font-bold tabular-nums">{v.score}</span>
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{v.skill}</p>
                      <p className="mt-0.5 text-[11px] text-app-muted">
                        {formatDate(v.verifiedAt)}
                        {v.claimedLevel ? ` · ${v.claimedLevel} claimed` : ''}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <VerifiedBadge level={v.level} size="sm" />
                        {diff && (
                          <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-semibold', diff.badge)}>
                            {diff.label}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </DashboardShell>
  );
}

function Stat({ icon: Icon, value, label }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border bg-[var(--surface-2)]/50 px-3.5 py-2.5">
      <Icon className="size-4 text-accent-indigo" />
      <span>
        <span className="block font-display text-sm font-bold leading-tight">{value}</span>
        <span className="block text-[10px] uppercase tracking-wider text-app-muted">{label}</span>
      </span>
    </div>
  );
}