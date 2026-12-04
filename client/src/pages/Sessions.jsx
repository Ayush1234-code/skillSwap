import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, CalendarClock, Clock3, Compass, Loader2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardShell from '../components/dashboard/DashboardShell.jsx';
import SessionCard from '../components/sessions/SessionCard.jsx';
import SessionBookingModal from '../components/sessions/SessionBookingModal.jsx';
import SessionsCalendar from '../components/sessions/SessionsCalendar.jsx';
import { fetchSessions, updateSession, retrySessionMeeting, deleteSession } from '../lib/sessions.js';
import { getAuthUser } from '../utils/auth.js';
import { cn } from '../utils/cn.js';

const TABS = [
  { id: 'requests', label: 'Requests', icon: Users },
  { id: 'upcoming', label: 'Upcoming', icon: CalendarDays },
  { id: 'calendar', label: 'Calendar', icon: CalendarClock },
  { id: 'history', label: 'History', icon: Clock3 },
];

const HISTORY_STATUSES = ['COMPLETED', 'CANCELLED', 'REJECTED'];

export default function Sessions() {
  const me = getAuthUser();
  const selfId = me?.id ?? me?._id;

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('requests');
  const [rescheduleSession, setRescheduleSession] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchSessions();
      setSessions(data ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const requests = sessions.filter((s) => s.status === 'PENDING');

  const upcoming = sessions.filter((s) => s.status === 'ACCEPTED');

  const history = sessions.filter((s) => HISTORY_STATUSES.includes(s.status));

  const calendarSessions = sessions.filter((s) => s.status === 'PENDING' || s.status === 'ACCEPTED');

  const handleAction = useCallback(
    async (action, session) => {
      setBusyId(session.id);
      setError('');
      try {
        await updateSession(session.id, { action });
        await refresh();
      } catch (err) {
        setError(err.message);
      } finally {
        setBusyId(null);
      }
    },
    [refresh]
  );

  const handleDelete = useCallback(
    async (session) => {
      setBusyId(session.id);
      setError('');
      try {
        await deleteSession(session.id);
        await refresh();
      } catch (err) {
        setError(err.message);
      } finally {
        setBusyId(null);
      }
    },
    [refresh]
  );

  const handleRetryMeeting = useCallback(
    async (session) => {
      setBusyId(session.id);
      setError('');
      try {
        await retrySessionMeeting(session.id);
        await refresh();
      } catch (err) {
        setError(err.message);
      } finally {
        setBusyId(null);
      }
    },
    [refresh]
  );

  const handleFeedback = useCallback(
    async (session, feedback) => {
      setBusyId(session.id);
      setError('');
      try {
        await updateSession(session.id, { action: 'feedback', ...feedback });
        await refresh();
        return true;
      } catch (err) {
        setError(err.message);
        return false;
      } finally {
        setBusyId(null);
      }
    },
    [refresh]
  );

  const handleRescheduleSuccess = useCallback(() => {
    setRescheduleSession(null);
    refresh();
  }, [refresh]);

  const empty = (
    <motion.div
      key="empty"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-dashed p-14 text-center"
    >
      <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-gradient-to-br from-indigo-500 to-cyan-500/80 text-white shadow-glow">
        <CalendarClock className="size-8" />
      </span>
      <h3 className="mt-4 font-display text-lg font-bold tracking-tight">No sessions yet</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm text-app-muted">
        Discover a match and book your first skill-swap session. It's the fastest way to start learning together.
      </p>
      <Link
        to="/matches"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 hover:shadow-indigo-500/45"
      >
        <Compass className="size-4" />
        Discover matches
      </Link>
    </motion.div>
  );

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
            <p className="text-xs font-semibold uppercase tracking-widest text-app-muted">Your sessions</p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Session <span className="text-gradient">Hub</span>
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-app-muted">
              All your skill-swap sessions in one place — requests, upcoming lessons, calendar view, and completed history.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 rounded-2xl border bg-[var(--surface)] px-3.5 py-2 shadow-card text-xs text-app-muted">
              <Clock3 className="size-3.5 text-accent-cyan" />
              {sessions.length} total
            </span>
            <Link
              to="/matches"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 hover:shadow-indigo-500/45"
            >
              <CalendarClock className="size-4" />
              New session
            </Link>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((t) => {
            const count =
              t.id === 'requests'
                ? requests.length
                : t.id === 'upcoming'
                  ? upcoming.length
                  : t.id === 'history'
                    ? history.length
                    : undefined;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  'relative flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-300',
                  tab === t.id
                    ? 'border-transparent bg-gradient-to-r from-accent-indigo to-accent-cyan text-white shadow-glow-sm'
                    : 'bg-[var(--surface)] text-app-muted hover:border-accent-indigo/40 hover:text-app-text'
                )}
              >
                <t.icon className="size-4" />
                {t.label}
                {count !== undefined && count > 0 && (
                  <span
                    className={cn(
                      'ml-0.5 grid min-w-5 place-items-center rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                      tab === t.id
                        ? 'bg-white/25 text-white'
                        : 'bg-accent-indigo/15 text-accent-indigo'
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {error && (
          <p className="rounded-2xl border border-accent-rose/30 bg-accent-rose/10 px-4 py-2.5 text-sm text-accent-rose">{error}</p>
        )}

        {loading && sessions.length === 0 ? (
          <div className="grid min-h-64 place-items-center">
            <Loader2 className="size-8 animate-spin text-accent-indigo" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {tab === 'calendar' && (
              <motion.div
                key="calendar"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {calendarSessions.length === 0 ? empty : (
                  <SessionsCalendar
                    sessions={calendarSessions}
                    onReschedule={setRescheduleSession}
                  />
                )}
              </motion.div>
            )}

            {tab === 'requests' && (
              <motion.div
                key="requests"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {requests.length === 0 ? (
                  <div className="rounded-3xl border border-dashed p-12 text-center text-sm text-app-muted">
                    No pending requests — you're all caught up.
                  </div>
                ) : (
                  <div className="grid gap-4 lg:grid-cols-2">
                    {requests.map((s, i) => (
                      <SessionCard
                        key={s.id}
                        session={s}
                        selfId={selfId}
                        onAction={handleAction}
                        onReschedule={setRescheduleSession}
                        onDelete={handleDelete}
                        onRetryMeeting={handleRetryMeeting}
                        onFeedback={handleFeedback}
                        busy={busyId === s.id}
                        index={i}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {tab === 'upcoming' && (
              <motion.div
                key="upcoming"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {upcoming.length === 0 ? (
                  <div className="rounded-3xl border border-dashed p-12 text-center text-sm text-app-muted">
                    No upcoming sessions — book one from your matches!
                  </div>
                ) : (
                  <div className="grid gap-4 lg:grid-cols-2">
                    {upcoming
                      .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
                      .map((s, i) => (
                        <SessionCard
                          key={s.id}
                          session={s}
                          selfId={selfId}
                          onAction={handleAction}
                          onReschedule={setRescheduleSession}
                          onDelete={handleDelete}
                          onRetryMeeting={handleRetryMeeting}
                          onFeedback={handleFeedback}
                          busy={busyId === s.id}
                          index={i}
                        />
                      ))}
                  </div>
                )}
              </motion.div>
            )}

            {tab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {history.length === 0 ? (
                  <div className="rounded-3xl border border-dashed p-12 text-center text-sm text-app-muted">
                    Completed and cancelled sessions will appear here.
                  </div>
                ) : (
                  <div className="grid gap-4 lg:grid-cols-2">
                    {history
                      .sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt))
                      .map((s, i) => (
                        <SessionCard
                          key={s.id}
                          session={s}
                          selfId={selfId}
                          onAction={handleAction}
                          onReschedule={setRescheduleSession}
                          onDelete={handleDelete}
                          onRetryMeeting={handleRetryMeeting}
                          onFeedback={handleFeedback}
                          busy={busyId === s.id}
                          index={i}
                        />
                      ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      <SessionBookingModal
        open={Boolean(rescheduleSession)}
        onClose={() => setRescheduleSession(null)}
        session={rescheduleSession}
        onSuccess={handleRescheduleSuccess}
      />
    </DashboardShell>
  );
}
