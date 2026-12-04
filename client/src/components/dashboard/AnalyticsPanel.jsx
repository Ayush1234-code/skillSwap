import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import useTheme from '../../hooks/useTheme.js';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border bg-[var(--surface)] px-3.5 py-2.5 text-xs shadow-card">
      <p className="mb-1.5 font-semibold text-app-text">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="flex items-center gap-1.5 text-app-muted">
          <span className="size-2 rounded-full" style={{ background: entry.color || entry.fill }} />
          {entry.name}: <span className="font-semibold text-app-text">{entry.value}</span>
        </p>
      ))}
    </div>
  );
}

const axisStyle = (dark) => ({
  fontSize: 11,
  fill: dark ? '#9aa5b8' : '#59637a',
});

const gridStroke = (dark) => (dark ? 'rgba(148,163,184,0.12)' : '#eceff7');

export default function AnalyticsPanel({ weekly, progress, index }) {
  const { dark } = useTheme();

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 + index * 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-app-muted">Analytics</p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight">Your learning, measured</h2>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {/* Weekly activity */}
        <div className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-accent-indigo/10 text-accent-indigo">
              <BarChart3 className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold">Weekly activity</p>
              <p className="text-[11px] text-app-muted">Hours & sessions this week</p>
            </div>
          </div>

          <div className="mt-5 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly} barGap={4} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={gridStroke(dark)} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={axisStyle(dark)} axisLine={false} tickLine={false} dy={8} />
                <YAxis tick={axisStyle(dark)} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(99,102,241,0.06)' }} />
                <Legend
                  wrapperStyle={{ fontSize: 11, color: dark ? '#9aa5b8' : '#59637a', paddingTop: 8 }}
                />
                <Bar dataKey="hours" name="Hours" fill="#6366F1" radius={[8, 8, 0, 0]} maxBarSize={28} />
                <Bar dataKey="sessions" name="Sessions" fill="#22D3EE" radius={[8, 8, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Learning progress */}
        <div className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-accent-cyan/10 text-accent-cyan">
              <TrendingUp className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold">Learning progress</p>
              <p className="text-[11px] text-app-muted">Progress vs. AI-set targets</p>
            </div>
          </div>

          <div className="mt-5 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={progress} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="progressFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366F1" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="targetFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#22D3EE" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={gridStroke(dark)} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="week" tick={axisStyle(dark)} axisLine={false} tickLine={false} dy={8} />
                <YAxis tick={axisStyle(dark)} axisLine={false} tickLine={false} unit="%" />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgba(99,102,241,0.3)' }} />
                <Legend wrapperStyle={{ fontSize: 11, color: dark ? '#9aa5b8' : '#59637a', paddingTop: 8 }} />
                <Area
                  type="monotone"
                  dataKey="target"
                  name="AI target"
                  stroke="#22D3EE"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="url(#targetFill)"
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="progress"
                  name="You"
                  stroke="#6366F1"
                  strokeWidth={2.5}
                  fill="url(#progressFill)"
                  dot={{ r: 3, fill: '#6366F1', strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.section>
  );
}