export const SESSION_STATUS = {
  PENDING: {
    label: 'Pending',
    badge: 'border-accent-amber/30 bg-accent-amber/10 text-accent-amber',
    dot: 'bg-accent-amber',
    text: 'text-accent-amber',
  },
  ACCEPTED: {
    label: 'Accepted',
    badge: 'border-accent-emerald/30 bg-accent-emerald/10 text-accent-emerald',
    dot: 'bg-accent-emerald',
    text: 'text-accent-emerald',
  },
  REJECTED: {
    label: 'Rejected',
    badge: 'border-accent-rose/30 bg-accent-rose/10 text-accent-rose',
    dot: 'bg-accent-rose',
    text: 'text-accent-rose',
  },
  COMPLETED: {
    label: 'Completed',
    badge: 'border-accent-violet/30 bg-accent-violet/10 text-accent-violet',
    dot: 'bg-accent-violet',
    text: 'text-accent-violet',
  },
  CANCELLED: {
    label: 'Cancelled',
    badge: 'border-[var(--border)] bg-[var(--surface-2)]/60 text-app-muted',
    dot: 'bg-app-muted/50',
    text: 'text-app-muted',
  },
};

export const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120];

export const TIME_OPTIONS = (() => {
  const times = [];
  for (let h = 8; h <= 20; h += 1) {
    for (const m of [0, 30]) {
      times.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    }
  }
  return times;
})();

const pad = (n) => String(n).padStart(2, '0');

export function toDateKey(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function toDateInputValue(date) {
  return toDateKey(date);
}

export function todayKey() {
  return toDateKey(new Date());
}

export function minBookingDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toDateKey(d);
}

export function formatDateLong(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function formatDateFull(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function formatTime(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

export function formatDuration(minutes) {
  if (minutes == null) return '';
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem ? `${h}h ${rem}m` : `${h}h`;
}

export function combineDateTime(date, time) {
  if (!date || !time) return null;
  return `${date}T${time}`;
}

export function isPast(value) {
  return new Date(value).getTime() < Date.now();
}