import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  Check,
  Clock3,
  Goal,
  Loader2,
  MapPin,
  MessageCircle,
  PenTool,
  UserPlus,
  Users,
} from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell.jsx';
import Button from '../components/ui/Button.jsx';
import SessionBookingModal from '../components/sessions/SessionBookingModal.jsx';
import { fetchPublicUser } from '../lib/users.js';
import { sendConnectRequest } from '../lib/notifications.js';
import { useSocket } from '../lib/socket.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { TIME_SLOTS, WEEKDAYS } from '../data/onboarding.js';
import { LEVEL_STYLES } from '../data/skillMeta.js';
import { getInitials } from '../components/messages/time.js';
import { cn } from '../utils/cn.js';

const slotLabel = (id) => TIME_SLOTS.find((s) => s.id === id)?.label ?? id;

export default function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: me } = useAuth() ?? {};
  const { onlineUsers } = useSocket() ?? {};

  const selfId = me?.id ?? me?._id ?? null;

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [connectSent, setConnectSent] = useState(false);
  const [connectError, setConnectError] = useState('');

  useEffect(() => {
    if (!userId || String(userId) === String(selfId)) {
      if (selfId) navigate('/profile', { replace: true });
      return undefined;
    }

    let active = true;
    setLoading(true);
    setError('');
    fetchPublicUser(userId)
      .then((data) => {
        if (active) setProfile(data);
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
  }, [userId, selfId, navigate]);

  const handleConnect = useCallback(async () => {
    setConnectError('');
    try {
      await sendConnectRequest(userId);
      setConnectSent(true);
    } catch (err) {
      setConnectError(err.message);
    }
  }, [userId]);

  const peer = useMemo(() => {
    if (!profile) return null;
    const teaches = (profile.skillsToTeach ?? []).map((s) => s.name).filter(Boolean);
    return {
      id: profile.id,
      name: profile.name,
      teaches,
      mutual: [...teaches, ...(profile.skillsToLearn ?? []).map((s) => s.name).filter(Boolean)].filter(
        (v, i, arr) => arr.indexOf(v) === i
      ),
    };
  }, [profile]);

  const initials = getInitials(profile?.name) || 'U';
  const isOnline = Boolean(profile && onlineUsers?.has(String(profile.id)));

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-app-muted">Member profile</p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {profile?.name?.split(' ')[0] ?? '…'}'s <span className="text-gradient">Profile</span>
            </h1>
          </div>
          <Link
            to="/matches"
            className="inline-flex items-center gap-1.5 rounded-full border bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-app-muted transition-colors hover:border-accent-indigo/40 hover:text-app-text"
          >
            <ArrowLeft className="size-3.5" />
            Back to matches
          </Link>
        </motion.div>

        {loading ? (
          <div className="grid place-items-center rounded-3xl border py-24">
            <Loader2 className="size-6 animate-spin text-accent-indigo" />
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-dashed p-14 text-center">
            <p className="font-display text-lg font-bold text-accent-rose">Profile unavailable</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-app-muted">{error}</p>
            <Button to="/matches" variant="outline" size="md" className="mt-5">
              Back to matches
            </Button>
          </div>
        ) : profile ? (
          <>
            {/* Identity card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card sm:p-7"
            >
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
                <div className="relative shrink-0">
                  {profile.profilePicture ? (
                    <img
                      src={profile.profilePicture}
                      alt={profile.name}
                      className="size-20 rounded-3xl object-cover shadow-glow"
                    />
                  ) : (
                    <span className="grid size-20 place-items-center rounded-3xl bg-gradient-to-br from-indigo-500 to-cyan-500 font-display text-2xl font-bold text-white shadow-glow">
                      {initials}
                    </span>
                  )}
                  {isOnline && (
                    <span className="absolute -bottom-1 -right-1 size-4 rounded-full border-2 border-[var(--surface)] bg-accent-emerald" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-xl font-bold tracking-tight">{profile.name}</h2>
                    <span className={cn('rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', LEVEL_STYLES[profile.experienceLevel] ?? 'border-[var(--border)] text-app-muted')}>
                      {profile.experienceLevel}
                    </span>
                    <span className="rounded-full border bg-[var(--surface-2)]/60 px-2.5 py-0.5 text-[11px] font-medium text-app-muted">
                      {isOnline ? 'Online now' : 'Offline'}
                    </span>
                  </div>
                  {profile.location && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-app-muted">
                      <MapPin className="size-3.5" />
                      {profile.location}
                    </p>
                  )}
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-app-muted">{profile.bio || 'No bio yet.'}</p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:flex-col lg:items-stretch">
                  <Button size="md" onClick={() => navigate(`/messages?peer=${profile.id}`)}>
                    <span className="inline-flex items-center gap-1.5">
                      <MessageCircle className="size-4" />
                      Start Chat
                    </span>
                  </Button>
                  <Button size="md" variant="outline" onClick={() => setBookingOpen(true)}>
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock className="size-4" />
                      Request Session
                    </span>
                  </Button>
                  <Button
                    size="md"
                    variant="ghost"
                    onClick={handleConnect}
                    disabled={connectSent}
                    className={cn(connectSent && 'border-accent-emerald/40 text-accent-emerald')}
                  >
                    {connectSent ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Check className="size-4" />
                        Request sent
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5">
                        <UserPlus className="size-4" />
                        Connect
                      </span>
                    )}
                  </Button>
                </div>
              </div>
              {connectError && <p className="mt-4 text-sm text-accent-rose">{connectError}</p>}
            </motion.div>

            {/* Skills */}
            <div className="grid gap-6 lg:grid-cols-2">
              <InfoCard
                icon={PenTool}
                className="text-accent-cyan"
                title="Can teach"
                items={(profile.skillsToTeach ?? []).map((s) => ({ name: s.name, level: s.level }))}
              />
              <InfoCard
                icon={BookOpen}
                className="text-accent-indigo"
                title="Wants to learn"
                items={(profile.skillsToLearn ?? []).map((s) => ({ name: s.name, level: s.level }))}
              />
            </div>

            {/* Goal + availability */}
            <div className="grid gap-6 lg:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card"
              >
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-accent-violet">
                  <Goal className="size-3.5" />
                  Career goal
                </p>
                <p className="mt-2 text-sm text-app-muted">
                  {profile.careerGoal?.label || 'Not shared yet.'}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card"
              >
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-accent-emerald">
                  <Clock3 className="size-3.5" />
                  Availability
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {(profile.availability?.days ?? []).length > 0 ? (
                    profile.availability.days.map((d) => (
                      <span key={d} className="rounded-full border bg-[var(--surface-2)]/60 px-2.5 py-1 text-[11px] font-medium text-app-muted">
                        {WEEKDAYS[d]?.short ?? d}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-app-muted">Flexible</span>
                  )}
                  {profile.availability?.slots?.map((s) => (
                    <span key={s} className="rounded-full border bg-[var(--surface-2)]/60 px-2.5 py-1 text-[11px] font-medium text-app-muted">
                      {slotLabel(s)}
                    </span>
                  ))}
                  {typeof profile.availability?.hours === 'number' && (
                    <span className="inline-flex items-center gap-1 rounded-full border bg-[var(--surface-2)]/60 px-2.5 py-1 text-[11px] font-medium text-app-muted">
                      <Users className="size-3" />
                      {profile.availability.hours} hrs/week
                    </span>
                  )}
                </div>
              </motion.div>
            </div>
          </>
        ) : null}
      </div>

      <SessionBookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        peer={peer}
        defaultSkill={peer?.mutual?.[0] ?? ''}
        onSuccess={() => setBookingOpen(false)}
      />
    </DashboardShell>
  );
}

function InfoCard({ icon: Icon, className, title, items }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card"
    >
      <p className={cn('flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest', className)}>
        <Icon className="size-3.5" />
        {title}
      </p>
      {items.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {items.map((s) => (
            <span key={s.name} className="rounded-full border bg-[var(--surface-2)]/60 px-2.5 py-1 text-[11px] font-medium text-app-muted">
              {s.name}
              {s.level && <span className="ml-1.5 text-app-muted/60">· {s.level}</span>}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-app-muted">Not shared yet.</p>
      )}
    </motion.div>
  );
}