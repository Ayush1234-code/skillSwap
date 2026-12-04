import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, BookOpen, Clock3, GraduationCap, Sparkles, TrendingUp } from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell.jsx';
import AnimatedCounter from '../components/ui/AnimatedCounter.jsx';
import useTheme from '../hooks/useTheme.js';
import { fetchAnalyticsSummary } from '../lib/analytics.js';
import { mockAnalyticsSummary } from '../data/analytics.js';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border bg-[var(--surface)] px-3.5 py-2.5 text-xs shadow-card">
      <p className="mb-1.5 font-semibold text-app-text">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey ?? entry.name} className="flex items-center gap-1.5 text-app-muted">
          <span className="size-2 rounded-full" style={{ background: entry.color || entry.fill || entry.payload?.fill }} />
          {entry.name}: <span className="font-semibold text-app-text">{entry.value}</span>
        </p>
      ))}
    </div>
  );
}

const axisStyle = (dark) => ({ fontSize: 11, fill: dark ? '#9aa5b8' : '#59637a' });
const gridStroke = (dark) => (dark ? 'rgba(148,163,184,0.12)' : '#eceff7');

const METRICS = [
  { key: 'totalHours', label: 'Total hours', icon: Clock3, accent: 'text-accent-indigo', tile: 'bg-accent-indigo/10', gradient: 'from-indigo-500 to-cyan-500' },
  { key: 'learningHours', label: 'Learning hours', icon: BookOpen, accent: 'text-accent-cyan', tile: 'bg-accent-cyan/10', gradient: 'from-cyan-500 to-emerald-500' },
  { key: 'teachingHours', label: 'Teaching hours', icon: GraduationCap, accent: 'text-accent-violet', tile: 'bg-accent-violet/10', gradient: 'from-violet-500 to-fuchsia-500' },
  { key: 'completedSessions', label: 'Sessions completed', icon: BarChart3, accent: 'text-accent-amber', tile: 'bg-accent-amber/10', gradient: 'from-amber-500 to-rose-500' },
];

function MetricCard({ metric, value, index }) {
  const Icon = metric.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 + index * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-3xl border bg-[var(--surface)] p-5 shadow-card transition-shadow duration-300 hover:shadow-glow"
    >
      <div className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-gradient-to-br opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
      <span className={`grid size-11 place-items-center rounded-2xl ${metric.tile}`}>
        <Icon className={`size-5 ${metric.accent}`} />
      </span>
      <p className="mt-5 font-display text-4xl font-bold tracking-tight tabular-nums">
        <AnimatedCounter to={value} duration={1.3} />
      </p>
      <p className="mt-1 text-sm font-semibold">{metric.label}</p>
      <div className="mt-4 h-1 overflow-hidden rounded-full bg-[var(--surface-2)]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ delay: 0.5 + index * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className={`h-full rounded-full bg-gradient-to-r ${metric.gradient}`}
        />
      </div>
    </motion.div>
  );
}

export default function Analytics() {
  const { dark } = useTheme();
  const [summary, setSummary] = useState(null);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchAnalyticsSummary()
      .then((data) => {
        if (!mounted) return;
        setSummary(data);
        setSynced(true);
      })
      .catch(() => {
        if (mounted) setSummary(mockAnalyticsSummary);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (!summary) return <AnalyticsSkeleton />;

  const pieData = [
    { name: 'Learning', value: summary.learningHours, fill: '#22D3EE' },
    { name: 'Teaching', value: summary.teachingHours, fill: '#8B5CF6' },
  ];

  return (
    <DashboardShell>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mb-8 flex flex-wrap items-end justify-between gap-3"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-cyan">Measure it</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-app-text sm:text-4xl">
            Analytics
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-app-muted">
            Every completed session and verification feeds straight in — hours, streaks and momentum,
            computed from real activity.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-cyan/30 bg-accent-cyan/10 px-3 py-1 text-xs font-semibold text-accent-cyan">
          <Sparkles className="size-3.5" />
          {synced ? 'Live from your activity' : 'Sample data preview'}
        </span>
      </motion.div>

      <div className="space-y-6">
        {/* Metric cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {METRICS.map((metric, i) => (
            <MetricCard key={metric.key} metric={metric} value={summary[metric.key]} index={i} />
          ))}
        </div>

        {/* Learning vs teaching breakdown */}
        <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-app-muted">Balance</p>
            <h3 className="mt-1 font-display text-xl font-bold tracking-tight">Learning vs teaching</h3>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={82}
                    paddingAngle={4}
                    strokeWidth={0}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: 11, color: dark ? '#9aa5b8' : '#59637a', paddingTop: 8 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-center text-xs text-app-muted">
              {summary.skillsLearned} skills learned · {summary.verifiedSkills} verified
            </p>
          </motion.div>

          {/* Weekly activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.36, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-accent-indigo/10 text-accent-indigo">
                <BarChart3 className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold">Weekly activity</p>
                <p className="text-[11px] text-app-muted">Hours & sessions, last 7 days</p>
              </div>
            </div>
            <div className="mt-5 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.weekly} barGap={4} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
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
          </motion.div>
        </div>

        {/* Monthly progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border bg-[var(--surface)] p-6 shadow-card"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-accent-emerald/10 text-accent-emerald">
                <TrendingUp className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold">Monthly progress</p>
                <p className="text-[11px] text-app-muted">Hours vs. {summary.monthly[0]?.target ?? 4}h weekly goal</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-3 py-1 text-xs font-semibold text-app-muted">
              <BookOpen className="size-3.5 text-accent-cyan" />
              4-week average <span className="font-bold text-app-text">{(summary.fourWeekAvg ?? 0).toFixed(1)}h</span>
            </span>
          </div>
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary.monthly} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="monthHoursFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366F1" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="monthTargetFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#22D3EE" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={gridStroke(dark)} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={axisStyle(dark)} axisLine={false} tickLine={false} dy={8} />
                <YAxis tick={axisStyle(dark)} axisLine={false} tickLine={false} unit="h" />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgba(99,102,241,0.3)' }} />
                <Legend
                  wrapperStyle={{ fontSize: 11, color: dark ? '#9aa5b8' : '#59637a', paddingTop: 8 }}
                />
                <Area
                  type="monotone"
                  dataKey="target"
                  name="Weekly goal"
                  stroke="#22D3EE"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="url(#monthTargetFill)"
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  name="Hours"
                  stroke="#6366F1"
                  strokeWidth={2.5}
                  fill="url(#monthHoursFill)"
                  dot={{ r: 3, fill: '#6366F1', strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </DashboardShell>
  );
}

function AnalyticsSkeleton() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-3xl border bg-[var(--surface)]" style={{ animationDelay: `${i * 100}ms` }} />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-3xl border bg-[var(--surface)]" />
        <div className="h-80 animate-pulse rounded-3xl border bg-[var(--surface)]" style={{ animationDelay: '100ms' }} />
      </div>
    </DashboardShell>
  );
}