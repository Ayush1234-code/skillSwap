import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import DashboardShell from '../components/dashboard/DashboardShell.jsx';
import PointsCard from '../components/achievements/PointsCard.jsx';
import BadgeCollection from '../components/achievements/BadgeCollection.jsx';
import Leaderboard from '../components/achievements/Leaderboard.jsx';
import { fetchMyGamification, fetchLeaderboard } from '../lib/gamification.js';
import { mockGamificationProfile, mockLeaderboard } from '../data/gamification.js';

export default function Achievements() {
  const [profile, setProfile] = useState(null);
  const [rows, setRows] = useState(null);

  useEffect(() => {
    let mounted = true;

    Promise.allSettled([fetchMyGamification(), fetchLeaderboard(10)])
      .then(([profileRes, boardRes]) => {
        if (!mounted) return;
        setProfile(profileRes.status === 'fulfilled' ? profileRes.value : mockGamificationProfile);
        setRows(profileRes.status === 'fulfilled' && boardRes.status === 'fulfilled'
          ? boardRes.value
          : mockLeaderboard);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!profile || !rows) {
    return <AchievementsSkeleton />;
  }

  return (
    <DashboardShell>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mb-8 flex flex-wrap items-end justify-between gap-3"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-amber">Game on</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-app-text sm:text-4xl">
            Achievements
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-app-muted">
            Swap skills, stack points and unlock badges — every completed session, teaching hour and
            verification moves you up the board.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-accent-amber/30 bg-accent-amber/10 px-3 py-1 text-xs font-semibold text-accent-amber">
          {profile.level?.title} · Lv {profile.level?.tier}
        </span>
      </motion.div>

      <div className="space-y-6">
        <PointsCard gamification={profile} />
        <BadgeCollection badges={profile.badges} />
        <Leaderboard rows={rows} />
      </div>
    </DashboardShell>
  );
}

function AchievementsSkeleton() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        {[88, 76, 64].map((h, i) => (
          <div key={i} style={{ height: h }}>
            <div
              className="h-full w-full animate-pulse rounded-3xl border bg-[var(--surface)]"
              style={{ animationDelay: `${i * 120}ms` }}
            />
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}