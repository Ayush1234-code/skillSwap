import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, CalendarDays, Clock3, Focus, MessageSquareText, X } from 'lucide-react';
import Input from '../ui/Input.jsx';
import Textarea from '../ui/Textarea.jsx';
import SelectableChip from '../ui/SelectableChip.jsx';
import Button from '../ui/Button.jsx';
import { skillCatalog } from '../../data/skills.js';
import {
  DURATION_OPTIONS,
  TIME_OPTIONS,
  combineDateTime,
  minBookingDate,
  toDateInputValue,
  toDateKey,
  formatDuration,
} from '../../data/sessions.js';
import { createSession, updateSession } from '../../lib/sessions.js';
import { cn } from '../../utils/cn.js';

const DURATION_LABELS = Object.fromEntries(DURATION_OPTIONS.map((d) => [d, formatDuration(d)]));

export default function SessionBookingModal({ open, onClose, peer, session, defaultSkill = '', onSuccess }) {
  const rescheduling = Boolean(session);
  const [skill, setSkill] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState(60);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;

    if (session) {
      const startsAt = new Date(session.startsAt);
      setSkill(session.skill ?? '');
      setDate(toDateKey(startsAt));
      setTime(`${String(startsAt.getHours()).padStart(2, '0')}:${String(startsAt.getMinutes()).padStart(2, '0')}`);
      setDuration(session.durationMinutes ?? 60);
      setMessage('');
    } else {
      setSkill(defaultSkill || peer?.mutual?.[0] || '');
      setDate(minBookingDate());
      setTime('09:00');
      setDuration(60);
      setMessage('');
    }
    setError('');
  }, [open, session, defaultSkill, peer]);

  const minDate = minBookingDate();

  const todayIso = toDateInputValue(new Date());

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setError('');

      if (!/^[0-9a-fA-F]{24}$/.test(String(peer?.id ?? ''))) {
        return setError('This match is not linked to a live account yet — please exchange messages to agree on a time.');
      }

      if (rescheduling) {
        if (!date || !time) return setError('Pick a date and time.');
      } else if (!skill.trim()) {
        return setError('Select the skill you want to work on.');
      } else if (!date || !time) {
        return setError('Pick a date and time.');
      }

      const startsAt = combineDateTime(date, time);
      if (!startsAt) return setError('That date and time are invalid.');

      setSubmitting(true);
      try {
        if (rescheduling) {
          await updateSession(session.id, {
            action: 'reschedule',
            startsAt,
            durationMinutes: duration,
          });
        } else {
          await createSession({
            peerId: peer?.id,
            skill: skill.trim(),
            startsAt,
            durationMinutes: duration,
            message: message.trim(),
          });
        }
        onSuccess?.({ rescheduled: rescheduling, startsAt, durationMinutes: duration });
        onClose();
      } catch (err) {
        setError(err.message);
      } finally {
        setSubmitting(false);
      }
    },
    [rescheduling, skill, date, time, duration, message, peer, session, onSuccess, onClose]
  );

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border bg-[var(--surface)] p-6 shadow-glow sm:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
                  <CalendarClock className="size-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold tracking-tight">
                    {rescheduling ? 'Reschedule session' : 'Request a session'}
                  </h2>
                  <p className="text-xs text-app-muted">
                    {rescheduling
                      ? `With ${sessionName(session)}`
                      : peer
                        ? `With ${peer?.name ?? '…'}`
                        : 'Pick a time that works for both of you.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="grid size-9 shrink-0 place-items-center rounded-xl text-app-muted transition-colors hover:bg-[var(--surface-2)] hover:text-app-text"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {/* Skill */}
              {!rescheduling && (
                <div>
                  <Input
                    label="Skill to work on"
                    name="skill"
                    icon={Focus}
                    value={skill}
                    onChange={(e) => setSkill(e.target.value)}
                    placeholder="e.g. React, Spanish, Guitar"
                    list="session-skill-list"
                    autoComplete="off"
                  />
                  <datalist id="session-skill-list">
                    {skillCatalog.map((s) => (
                      <option key={s.name} value={s.name} />
                    ))}
                  </datalist>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(peer?.mutual ?? [])
                      .concat(peer?.teaches ?? [])
                      .filter((v, i, arr) => arr.indexOf(v) === i)
                      .slice(0, 5)
                      .map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSkill(s)}
                          className={cn(
                            'rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
                            skill === s
                              ? 'border-accent-indigo/50 bg-accent-indigo/15 text-accent-indigo'
                              : 'text-app-muted hover:border-accent-indigo/40 hover:text-app-text'
                          )}
                        >
                          {s}
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {/* Date + time */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="session-date" className="mb-2 block text-sm font-medium">
                    Date
                  </label>
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-app-muted" />
                    <input
                      id="session-date"
                      type="date"
                      min={minDate}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-3 text-sm text-app-text outline-none transition-all duration-200 focus:border-accent-indigo/50 focus:ring-2 focus:ring-accent-indigo/20"
                    />
                  </div>
                  {date === todayIso && (
                    <p className="mt-1.5 text-[11px] text-app-muted">Today — pick a future time below.</p>
                  )}
                </div>

                <div>
                  <label htmlFor="session-time" className="mb-2 block text-sm font-medium">
                    Time
                  </label>
                  <div className="relative">
                    <Clock3 className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-app-muted" />
                    <select
                      id="session-time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-10 text-sm text-app-text outline-none transition-all duration-200 focus:border-accent-indigo/50 focus:ring-2 focus:ring-accent-indigo/20"
                    >
                      {TIME_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {formatClock(t)}
                        </option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-app-muted">▾</span>
                  </div>
                </div>
              </div>

              {/* Duration */}
              <div>
                <p className="mb-2 text-sm font-medium">Duration</p>
                <div className="flex flex-wrap gap-2">
                  {DURATION_OPTIONS.map((d) => (
                    <SelectableChip
                      key={d}
                      label={DURATION_LABELS[d]}
                      selected={duration === d}
                      onClick={() => setDuration(d)}
                      className="!px-3.5 !py-2 text-xs"
                    />
                  ))}
                </div>
              </div>

              {/* Message */}
              {!rescheduling && (
                <Textarea
                  label="Message (optional)"
                  name="session-message"
                  icon={MessageSquareText}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What would you like to learn together? Any goals, prep, or links…"
                  maxLength={500}
                  rows={3}
                />
              )}

              {error && <p className="text-sm text-accent-rose">{error}</p>}

              <div className="flex items-center gap-3 pt-1">
                <Button type="button" variant="ghost" size="md" className="flex-1" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" size="md" className="flex-1" loading={submitting}>
                  {rescheduling ? 'Confirm new time' : 'Send request'}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function sessionName(session) {
  return session?.peer?.name ?? session?.requester?.name ?? 'your partner';
}

function formatClock(t) {
  const [h, m] = t.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}