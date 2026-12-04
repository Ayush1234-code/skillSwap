import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  ExternalLink,
  MessageSquareText,
  Timer,
  Trash2,
  Undo2,
  Video,
  Star,
  X,
} from 'lucide-react';
import Button from '../ui/Button.jsx';
import {
  SESSION_STATUS,
  formatDateLong,
  formatDuration,
  formatTime,
  isPast,
} from '../../data/sessions.js';
import { cn } from '../../utils/cn.js';

export default function SessionCard({ session, selfId, onAction, onReschedule, onDelete, onRetryMeeting, onFeedback, busy = false, index = 0 }) {
  const me = String(selfId);
  const myFeedback = (session.feedback ?? []).find((entry) => entry.by === me);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [rating, setRating] = useState(myFeedback?.rating ?? 5);
  const [comment, setComment] = useState(myFeedback?.comment ?? '');
  const status = SESSION_STATUS[session.status] ?? SESSION_STATUS.PENDING;
  const other = session.isRequester ? session.peer : session.requester;
  const past = isPast(session.startsAt);
  const showActions =
    session.status === 'PENDING' || session.status === 'ACCEPTED';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 + index * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-3xl border bg-[var(--surface)] p-6 shadow-card transition-all duration-300 hover:border-accent-indigo/30 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        {/* Partner + meta */}
        <div className="flex min-w-0 items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 font-display text-sm font-bold text-white shadow-lg shadow-indigo-500/25">
            {(other?.name ?? '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate font-display text-base font-bold tracking-tight">{other?.name ?? 'Partner'}</h3>
              <span className={cn('rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', status.badge)}>
                {status.label}
              </span>
              {session.isRequester && session.status === 'PENDING' && (
                <span className="rounded-full border border-accent-indigo/25 bg-accent-indigo/10 px-2.5 py-0.5 text-[11px] font-medium text-accent-indigo">
                  Outgoing request
                </span>
              )}
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-app-muted">
              <span className="flex items-center gap-1">
                <CalendarDays className="size-3.5" />
                {formatDateLong(session.startsAt)}
              </span>
              <span className="flex items-center gap-1">
                <Clock3 className="size-3.5" />
                {formatTime(session.startsAt)}
              </span>
              <span className="flex items-center gap-1">
                <Timer className="size-3.5" />
                {formatDuration(session.durationMinutes)}
              </span>
            </p>
          </div>
        </div>

        {/* Skill chip */}
        <span className="rounded-full border border-accent-cyan/25 bg-accent-cyan/10 px-3 py-1 text-xs font-semibold text-accent-cyan">
          {session.skill}
        </span>
      </div>

      {/* Message */}
      {session.message ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[var(--surface-2)]/60 p-3.5 text-[13px] leading-relaxed text-app-muted">
          <MessageSquareText className="mt-0.5 size-4 shrink-0 text-app-muted" />
          <span>{session.message}</span>
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed p-3 text-center text-[11px] text-app-muted/70">
          No message attached
        </div>
      )}

      {/* Context hint */}
      {past && (session.status === 'ACCEPTED' || session.status === 'PENDING') && (
        <p className="mt-3 text-[11px] italic text-app-muted">This session time has already passed.</p>
      )}
      {session.isPeer && session.status === 'PENDING' && (
        <p className="mt-3 text-[11px] italic text-accent-amber">
          {session.requester?.name?.split(' ')[0] ?? 'They'} asked you for this session.
        </p>
      )}

      {session.status === 'COMPLETED' && (
        <div className="mt-4 rounded-2xl border bg-[var(--surface-2)]/50 p-4">
          {myFeedback && !feedbackOpen ? (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="flex items-center gap-1 text-accent-amber">
                {Array.from({ length: myFeedback.rating }).map((_, i) => <Star key={i} className="size-3.5 fill-current" />)}
              </span>
              <span className="text-app-muted">Your feedback is saved.</span>
              <button type="button" onClick={() => setFeedbackOpen(true)} className="ml-auto text-xs font-semibold text-accent-indigo">Edit</button>
            </div>
          ) : feedbackOpen ? (
            <form onSubmit={async (event) => { event.preventDefault(); const saved = await onFeedback?.(session, { rating, comment }); if (saved) setFeedbackOpen(false); }} className="space-y-3">
              <p className="text-sm font-semibold">How was your session?</p>
              <div className="flex items-center gap-1" role="radiogroup" aria-label="Session rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value} star${value === 1 ? '' : 's'}`} onClick={() => setRating(value)} className="rounded p-1 text-accent-amber">
                    <Star className={cn('size-5', rating >= value ? 'fill-current' : '')} />
                  </button>
                ))}
              </div>
              <textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={500} rows={2} placeholder="Share a few thoughts (optional)" className="w-full resize-y rounded-xl border bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-accent-indigo/50" />
              <div className="flex gap-2">
                <Button size="sm" type="submit" loading={busy} className="!text-xs">Save feedback</Button>
                <Button size="sm" type="button" variant="ghost" onClick={() => setFeedbackOpen(false)} className="!text-xs">Cancel</Button>
              </div>
            </form>
          ) : (
            <Button size="sm" variant="outline" className="!text-xs" onClick={() => setFeedbackOpen(true)}>
              <Star className="size-4" /> Leave feedback
            </Button>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        {session.status === 'PENDING' && session.isPeer && (
          <>
            <Button size="sm" className="flex-1 !text-xs" loading={busy} onClick={() => onAction?.('accept', session)}>
              <Check className="size-4" />
              Accept
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="flex-1 !text-xs !text-accent-rose"
              onClick={() => onAction?.('reject', session)}
            >
              <X className="size-4" />
              Reject
            </Button>
          </>
        )}

        {session.status === 'PENDING' && session.isRequester && (
          <Button size="sm" variant="outline" className="!text-xs" onClick={() => onAction?.('cancel', session)}>
            Withdraw request
          </Button>
        )}

        {session.status === 'ACCEPTED' && (
          <>
            {session.meetingUrl ? (
              <Button
                href={session.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="sm"
                className="!text-xs"
              >
                <Video className="size-4" />
                Join Session
                <ExternalLink className="size-3.5" />
              </Button>
            ) : (
              <Button size="sm" variant="outline" className="!text-xs" loading={busy} onClick={() => onRetryMeeting?.(session)}>
                <Video className="size-4" />
                {session.meetingStatus === 'CREATING' ? 'Check Meet link' : 'Set up Google Meet'}
              </Button>
            )}
            <Button size="sm" variant="outline" className="!text-xs" onClick={() => onReschedule?.(session)}>
              <Undo2 className="size-4" />
              Reschedule
            </Button>
            <Button size="sm" variant="ghost" className="!text-xs" onClick={() => onAction?.('complete', session)}>
              <CheckCircle2 className="size-4" />
              Mark completed
            </Button>
            <Button size="sm" variant="ghost" className="!text-xs !text-accent-rose" onClick={() => onAction?.('cancel', session)}>
              <X className="size-4" />
              Cancel
            </Button>
          </>
        )}

        {!showActions && (
          <Button
            size="sm"
            variant="ghost"
            className="!text-xs !text-app-muted"
            onClick={() => onDelete?.(session)}
          >
            <Trash2 className="size-4" />
            Remove
          </Button>
        )}
      </div>
    </motion.article>
  );
}
