import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCheck, MessageCircle, Sparkles, UserPlus, UserRoundX, CalendarClock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSocket } from '../../lib/socket.jsx';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../lib/notifications.js';
import { formatConversationTime } from '../messages/time.js';
import { cn } from '../../utils/cn.js';

const TYPE_META = {
  message: { icon: MessageCircle, className: 'text-accent-indigo bg-accent-indigo/10' },
  session: { icon: CalendarClock, className: 'text-accent-cyan bg-accent-cyan/10' },
  match: { icon: Sparkles, className: 'text-accent-violet bg-accent-violet/10' },
  connect: { icon: UserPlus, className: 'text-accent-emerald bg-accent-emerald/10' },
  system: { icon: UserRoundX, className: 'text-app-muted bg-[var(--surface-2)]' },
};

export default function NotificationBell() {
  const navigate = useNavigate();
  const { socket } = useSocket() ?? {};
  const { user, token } = useAuth() ?? {};
  const selfId = user?.id ?? user?._id ?? null;

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState('');

  const openRef = useRef(open);
  openRef.current = open;

  const refresh = useCallback(async () => {
    if (!selfId) return;
    try {
      setLoading(true);
      const res = await fetchNotifications(30);
      setItems(res.data ?? []);
      setUnread(res.meta?.unread ?? 0);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [selfId]);

  useEffect(() => {
    refresh();
  }, [refresh, token]);

  useEffect(() => {
    if (!socket || !selfId) return undefined;

    const onNew = ({ notification }) => {
      if (!notification) return;
      if (!openRef.current) setUnread((n) => n + 1);
      setItems((prev) => (prev.some((x) => x.id === notification.id) ? prev : [notification, ...prev]));
    };
    socket.on('notification:new', onNew);

    return () => {
      socket.off('notification:new', onNew);
    };
  }, [socket, selfId]);

  const handleOpen = (n) => {
    setOpen(false);
    if (!n.read) {
      markNotificationRead(n.id)
        .then((res) => {
          setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
          if (typeof res?.data?.unread === 'number') setUnread(res.data.unread);
        })
        .catch(() => {
          /* badge correction happens on next refresh */
        });
    }
    if (n.link) navigate(n.link);
  };

  const handleMarkAll = async () => {
    setMarkingAll(true);
    try {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((x) => ({ ...x, read: true })));
      setUnread(0);
    } catch (e) {
      setError(e.message);
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="relative">
      <IconButton label="Notifications" onClick={() => setOpen((o) => !o)}>
        <Bell className="size-[18px]" />
        {unread > 0 && <Badge count={unread} />}
      </IconButton>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40"
            />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 top-12 z-50 w-[min(92vw,22rem)] overflow-hidden rounded-3xl border bg-[var(--surface)] shadow-glow"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[var(--border)]/60 px-4 py-3">
                <p className="font-display text-sm font-bold">Notifications</p>
                <button
                  type="button"
                  onClick={handleMarkAll}
                  disabled={unread === 0 || markingAll}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent-indigo transition-opacity disabled:opacity-40"
                >
                  <CheckCheck className="size-3.5" />
                  {markingAll ? '…' : 'Mark all read'}
                </button>
              </div>

              {/* List */}
              <div className="max-h-[22rem] overflow-y-auto">
                {loading && items.length === 0 && (
                  <p className="px-4 py-10 text-center text-xs text-app-muted">Loading notifications…</p>
                )}
                {!loading && items.length === 0 && (
                  <div className="px-4 py-10 text-center">
                    <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-[var(--surface-2)] text-app-muted">
                      <Bell className="size-5" />
                    </span>
                    <p className="mt-3 text-sm font-semibold">You are all caught up</p>
                    <p className="mx-auto mt-1 max-w-[16rem] text-xs text-app-muted">
                      New messages, match alerts and session updates land here.
                    </p>
                  </div>
                )}
                {items.map((n) => {
                  const meta = TYPE_META[n.type] ?? TYPE_META.system;
                  const Icon = meta.icon;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => handleOpen(n)}
                      className={cn(
                        'flex w-full items-start gap-3 border-b border-[var(--border)]/40 px-4 py-3 text-left transition-colors hover:bg-[var(--surface-2)]/60',
                        !n.read && 'bg-accent-indigo/[0.04]'
                      )}
                    >
                      <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', meta.className)}>
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold leading-snug">{n.title}</span>
                          {!n.read && <span className="mt-1 size-2 shrink-0 rounded-full bg-accent-rose" />}
                        </span>
                        {n.body && <span className="mt-0.5 block text-xs leading-relaxed text-app-muted">{n.body}</span>}
                        <span className="mt-1 block text-[10px] text-app-muted/70">
                          {n.createdAt ? formatConversationTime(n.createdAt) : ''}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {error && <p className="border-t border-[var(--border)]/40 px-4 py-2 text-[11px] text-accent-rose">{error}</p>}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function IconButton({ children, label, onClick, className }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        'relative grid size-10 place-items-center rounded-xl text-app-muted transition-colors hover:bg-[var(--surface-2)] hover:text-app-text',
        className
      )}
    >
      {children}
    </button>
  );
}

function Badge({ count }) {
  return (
    <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-gradient-to-br from-accent-rose to-accent-amber px-1 py-px text-[9px] font-bold leading-tight text-white ring-2 ring-[var(--bg)]">
      {count > 9 ? '9+' : count}
    </span>
  );
}