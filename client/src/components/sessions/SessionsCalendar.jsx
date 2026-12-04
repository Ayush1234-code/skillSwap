import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  SESSION_STATUS,
  formatDuration,
  formatTime,
  toDateKey,
} from '../../data/sessions.js';
import { cn } from '../../utils/cn.js';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const STATUS_ORDER = ['ACCEPTED', 'PENDING', 'COMPLETED', 'CANCELLED', 'REJECTED'];

export default function SessionsCalendar({ sessions, onReschedule }) {
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selected, setSelected] = useState(() => toDateKey(now));

  const byDate = useMemo(() => {
    const map = new Map();
    sessions.forEach((s) => {
      const key = toDateKey(s.startsAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(s);
    });
    return map;
  }, [sessions]);

  const { cells, monthLabel } = useMemo(() => {
    const { year, month } = cursor;
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    const todayKey = toDateKey(new Date());

    const cells = [];
    for (let i = 0; i < totalCells; i += 1) {
      const dayNumber = i - startOffset + 1;
      const inMonth = dayNumber >= 1 && dayNumber <= daysInMonth;
      const date = inMonth ? new Date(year, month, dayNumber) : null;
      cells.push({
        key: toDateKey(date ?? new Date(year, month, dayNumber)),
        dayNumber,
        inMonth,
        isToday: inMonth && toDateKey(date) === todayKey,
      });
    }
    return { cells, monthLabel: `${MONTHS[month]} ${year}` };
  }, [cursor]);

  const selectedSessions = byDate.get(selected) ?? [];
  const selectedLabel = selected
    ? new Intl.DateTimeFormat('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(
        new Date(selected + 'T12:00:00')
      )
    : '';

  const move = (delta) => {
    setCursor((c) => {
      const d = new Date(c.year, c.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const goToday = () => {
    const d = new Date();
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
    setSelected(toDateKey(d));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-xl bg-accent-indigo/10 text-accent-indigo">
            <CalendarDays className="size-4" />
          </span>
          <h2 className="font-display text-lg font-bold tracking-tight">{monthLabel}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToday}
            className="rounded-full border px-3.5 py-1.5 text-xs font-medium text-app-muted transition-colors hover:border-accent-indigo/40 hover:text-app-text"
          >
            Today
          </button>
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => move(-1)}
            className="grid size-9 place-items-center rounded-xl border text-app-muted transition-colors hover:border-accent-indigo/40 hover:text-app-text"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => move(1)}
            className="grid size-9 place-items-center rounded-xl border text-app-muted transition-colors hover:border-accent-indigo/40 hover:text-app-text"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-app-muted">
        {STATUS_ORDER.map((status) => (
          <span key={status} className="flex items-center gap-1.5">
            <span className={cn('size-2 rounded-full', SESSION_STATUS[status]?.dot)} />
            {SESSION_STATUS[status]?.label}
          </span>
        ))}
      </div>

      {/* Grid */}
      <div className="overflow-hidden rounded-3xl border bg-[var(--surface)] shadow-card">
        <div className="grid grid-cols-7 divide-x divide-x divide-[var(--border)] border-b border-[var(--border)] bg-[var(--surface-2)]/40">
          {WEEKDAYS.map((d) => (
            <div key={d} className="px-2 py-2 text-center text-[11px] font-bold uppercase tracking-wider text-app-muted">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 divide-x divide-[var(--border)]">
          {cells.map((cell) => {
            const daySessions = byDate.get(cell.key) ?? [];
            const active = cell.key === selected && cell.inMonth;
            return (
              <button
                key={cell.key}
                type="button"
                disabled={!cell.inMonth}
                onClick={() => setSelected(cell.key)}
                className={cn(
                  'relative flex min-h-16 flex-col items-start gap-1 p-2 text-left transition-colors sm:min-h-20 sm:p-2.5',
                  cell.inMonth
                    ? 'hover:bg-accent-indigo/[0.06]'
                    : 'bg-[var(--surface-2)]/30 text-app-muted/40',
                  active && 'bg-accent-indigo/10'
                )}
              >
                <span
                  className={cn(
                    'grid size-6 place-items-center rounded-full text-xs font-medium',
                    cell.isToday && 'bg-gradient-to-br from-indigo-500 to-cyan-500 font-bold text-white shadow-glow-sm'
                  )}
                >
                  {cell.dayNumber}
                </span>
                {daySessions.length > 0 && (
                  <span className="flex items-center gap-1">
                    {daySessions.slice(0, 3).map((s) => (
                      <span
                        key={s.id}
                        title={`${s.skill} · ${formatTime(s.startsAt)}`}
                        className={cn('size-1.5 rounded-full', SESSION_STATUS[s.status]?.dot)}
                      />
                    ))}
                    {daySessions.length > 3 && <span className="text-[9px] text-app-muted">+{daySessions.length - 3}</span>}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Day detail */}
      <div>
        <p className="text-sm font-semibold text-app-muted">{selectedLabel}</p>
        {selectedSessions.length === 0 ? (
          <div className="mt-2 rounded-2xl border border-dashed p-8 text-center text-sm text-app-muted">
            No sessions scheduled for this day.
          </div>
        ) : (
          <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
            {selectedSessions.map((s) => {
              const status = SESSION_STATUS[s.status] ?? SESSION_STATUS.PENDING;
              const other = s.isRequester ? s.peer : s.requester;
              const hasReschedule = s.status === 'ACCEPTED';
              return (
                <div
                  key={s.id}
                  className="flex items-center gap-3 rounded-2xl border bg-[var(--surface)] p-3.5 shadow-card"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-[11px] font-bold text-white">
                    {(other?.name ?? '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {s.skill} <span className="text-app-muted">· {other?.name}</span>
                    </p>
                    <p className="text-[11px] text-app-muted">
                      {formatTime(s.startsAt)} · {formatDuration(s.durationMinutes)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-semibold', status.badge)}>
                      {status.label}
                    </span>
                    {hasReschedule && (
                      <button
                        type="button"
                        onClick={() => onReschedule?.(s)}
                        className="text-[11px] font-medium text-accent-indigo transition-colors hover:text-accent-cyan"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}