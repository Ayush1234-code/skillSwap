import { motion } from 'framer-motion';
import { cn } from '../../utils/cn.js';

export default function MatchScoreRing({ pct, size = 96, stroke = 7, showLabel = true, delay = 0.4 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  const tone =
    pct >= 92
      ? { stops: ['#22D3EE', '#10B981'], text: 'text-accent-emerald', glow: 'shadow-emerald-500/30' }
      : pct >= 85
        ? { stops: ['#818CF8', '#22D3EE'], text: 'text-accent-indigo', glow: 'shadow-indigo-500/30' }
        : { stops: ['#8B5CF6', '#22D3EE'], text: 'text-accent-violet', glow: 'shadow-violet-500/30' };

  const gradId = `matchGrad-${Math.round((size + (pct % 7)) * 1000)}`;

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--surface-2)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ delay, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={tone.stops[0]} />
            <stop offset="100%" stopColor={tone.stops[1]} />
          </linearGradient>
        </defs>
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn('font-display font-bold tracking-tight', tone.text, size >= 88 ? 'text-lg' : 'text-sm')}>
          {pct}%
        </span>
        {showLabel && <span className="text-[9px] font-semibold uppercase tracking-wider text-app-muted">match</span>}
      </div>
    </div>
  );
}