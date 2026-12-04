export const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const LEVEL_META = {
  Beginner: {
    label: 'Beginner',
    ring: '#f43f5e',
    badge: 'border-accent-rose/30 bg-accent-rose/10 text-accent-rose',
    text: 'text-accent-rose',
    blurb: 'Good foundation — keep practicing with real tasks.',
  },
  Intermediate: {
    label: 'Intermediate',
    ring: '#f59e0b',
    badge: 'border-accent-amber/30 bg-accent-amber/10 text-accent-amber',
    text: 'text-accent-amber',
    blurb: 'Solid working knowledge — reach for applied projects.',
  },
  Advanced: {
    label: 'Advanced',
    ring: '#22d3ee',
    badge: 'border-accent-cyan/30 bg-accent-cyan/10 text-accent-cyan',
    text: 'text-accent-cyan',
    blurb: 'Strong depth — you can mentor others in this skill.',
  },
  Expert: {
    label: 'Expert',
    ring: '#10b981',
    badge: 'border-accent-emerald/30 bg-accent-emerald/10 text-accent-emerald',
    text: 'text-accent-emerald',
    blurb: 'Verified mastery — a trusted teacher on this skill.',
  },
};

export const DIFFICULTY_META = {
  easy: { label: 'Easy', badge: 'border-accent-emerald/30 bg-accent-emerald/10 text-accent-emerald' },
  medium: { label: 'Medium', badge: 'border-accent-amber/30 bg-accent-amber/10 text-accent-amber' },
  hard: { label: 'Hard', badge: 'border-accent-rose/30 bg-accent-rose/10 text-accent-rose' },
};

export const STATUS_META = {
  IN_PROGRESS: { label: 'In progress', badge: 'border-accent-amber/30 bg-accent-amber/10 text-accent-amber' },
  COMPLETED: { label: 'Completed', badge: 'border-accent-emerald/30 bg-accent-emerald/10 text-accent-emerald' },
  EXPIRED: { label: 'Expired', badge: 'border-[var(--border)] bg-[var(--surface-2)]/60 text-app-muted' },
};

const pad = (n) => String(n).padStart(2, '0');

export function formatTimeLeft(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.floor(seconds ?? 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m === 0) return `${s}s`;
  return rem ? `${m}m ${rem}s` : `${m}m`;
}

export function formatDate(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(d);
}

export const skillFromProfile = (teaching, learning) => {
  const list = [
    ...(teaching ?? []).map((s) => ({ skill: s.skill ?? s.name, level: s.level ?? s.proficiency ?? 'Intermediate' })),
    ...(learning ?? []).map((s) => ({ skill: s.skill ?? s.name, level: s.level ?? s.proficiency ?? 'Beginner' })),
  ];
  return list.filter((s) => s.skill && typeof s.skill === 'string');
};