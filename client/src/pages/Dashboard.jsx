import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Sparkles, SunMedium } from 'lucide-react';
import DashboardShell from '../components/dashboard/DashboardShell.jsx';
import StatCard from '../components/dashboard/StatCard.jsx';
import AIInsightCard from '../components/dashboard/AIInsightCard.jsx';
import SmartMatches from '../components/dashboard/SmartMatches.jsx';
import TodaysPlan from '../components/dashboard/TodaysPlan.jsx';
import RecentActivity from '../components/dashboard/RecentActivity.jsx';

const AnalyticsPanel = lazy(() => import('../components/dashboard/AnalyticsPanel.jsx'));
import { dashboardUser } from '../data/dashboard.js';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchDashboard } from '../lib/dashboard.js';

export default function Dashboard() {
  const { user } = useAuth() ?? {};
  const me = user ?? dashboardUser;
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setError(null);
    setData(null);
    fetchDashboard()
      .then((payload) => {
        if (!active) return;
        setData(payload);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const firstName = me.firstName || (me.name ?? '').split(/\s+/)[0] || 'there';

  return (
    <DashboardShell>
      <div className="space-y-8">
        {/* Welcome */}
        <div className="relative">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-app-muted">{today}</p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, <span className="text-gradient">{firstName}</span> 👋
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative mt-5 overflow-hidden rounded-3xl border bg-gradient-to-r from-accent-indigo/12 via-[var(--surface)] to-accent-cyan/12 p-6 shadow-card sm:p-7"
          >
            <div className="pointer-events-none absolute -right-10 -top-12 size-44 rounded-full bg-accent-cyan/15 blur-[60px]" />
            <div className="pointer-events-none absolute -bottom-16 left-1/3 size-40 rounded-full bg-accent-indigo/15 blur-[60px]" />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-glow-sm">
                <SunMedium className="size-6" />
              </span>
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-accent-indigo">
                  <Sparkles className="size-3.5" />
                  AI coach · Morning note
                </p>
                <p className="mt-1.5 max-w-3xl text-sm font-medium leading-relaxed sm:text-[15px]">
                  {data ? `${data.aiWelcome.title} ${data.aiWelcome.message}` : 'Loading your live activity…'}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {error ? (
          <div className="rounded-3xl border border-dashed p-14 text-center">
            <p className="font-display text-lg font-bold text-accent-rose">Could not load your dashboard</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-app-muted">{error}</p>
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5"
            >
              <RefreshCw className="size-3.5" />
              Try again
            </button>
          </div>
        ) : !data ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* Stat cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {data.stats.map((stat, i) => (
                <StatCard key={stat.id} stat={stat} index={i} />
              ))}
            </div>

            {/* AI insights + today's plan */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="grid gap-6 lg:col-span-8">
                {data.aiInsights.map((insight, i) => (
                  <AIInsightCard key={i} insight={insight} index={i} />
                ))}
              </div>
              <div className="lg:col-span-4">
                <TodaysPlan plan={data.todaysPlan} index={2} />
              </div>
            </div>

            {/* Matches */}
            <SmartMatches matches={data.smartMatches} index={3} />

            {/* Analytics */}
            <Suspense
              fallback={
                <div className="grid gap-5 lg:grid-cols-2">
                  {[0, 1].map((i) => (
                    <div key={i} className="h-80 animate-pulse rounded-3xl border bg-[var(--surface)]" />
                  ))}
                </div>
              }
            >
              <AnalyticsPanel weekly={data.weeklyActivity} progress={data.learningProgress} index={4} />
            </Suspense>

            {/* Recent activity */}
            <RecentActivity activity={data.recentActivity} index={5} />
          </>
        )}
      </div>
    </DashboardShell>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="h-24 animate-pulse rounded-3xl border bg-[var(--surface)]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-40 animate-pulse rounded-3xl border bg-[var(--surface)]" style={{ animationDelay: `${i * 100}ms` }} />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-3xl border bg-[var(--surface)]" />
      <div className="h-80 animate-pulse rounded-3xl border bg-[var(--surface)]" style={{ animationDelay: '100ms' }} />
    </div>
  );
}