import { BadgeCheck, Compass, Flame, GraduationCap, UserPlus, Zap } from 'lucide-react';

export const BADGES = [
  { code: 'first_connection', name: 'First Connection', description: 'Make your first connection with a swap partner.', category: 'Social' },
  { code: 'helpful_mentor', name: 'Helpful Mentor', description: 'Teach someone in a completed session.', category: 'Teaching' },
  { code: 'skill_explorer', name: 'Skill Explorer', description: 'Complete your first skill verification.', category: 'Learning' },
  { code: 'streak_7', name: '7 Day Streak', description: 'Stay active for 7 days in a row.', category: 'Consistency' },
  { code: 'streak_30', name: '30 Day Streak', description: 'Stay active for 30 days in a row.', category: 'Consistency' },
  { code: 'verified_expert', name: 'Verified Expert', description: 'Score 80+ on a skill verification.', category: 'Expertise' },
];

const STYLE = {
  first_connection: {
    icon: UserPlus,
    accent: 'text-accent-indigo',
    tile: 'bg-accent-indigo/10',
    gradient: 'from-indigo-500/20 to-cyan-500/20',
  },
  helpful_mentor: {
    icon: GraduationCap,
    accent: 'text-accent-cyan',
    tile: 'bg-accent-cyan/10',
    gradient: 'from-cyan-500/20 to-emerald-500/20',
  },
  skill_explorer: {
    icon: Compass,
    accent: 'text-accent-violet',
    tile: 'bg-accent-violet/10',
    gradient: 'from-violet-500/20 to-fuchsia-500/20',
  },
  streak_7: {
    icon: Flame,
    accent: 'text-accent-amber',
    tile: 'bg-accent-amber/10',
    gradient: 'from-amber-500/20 to-rose-500/20',
  },
  streak_30: {
    icon: Zap,
    accent: 'text-accent-amber',
    tile: 'bg-accent-amber/10',
    gradient: 'from-rose-500/20 to-amber-500/20',
  },
  verified_expert: {
    icon: BadgeCheck,
    accent: 'text-accent-emerald',
    tile: 'bg-accent-emerald/10',
    gradient: 'from-emerald-500/20 to-teal-500/20',
  },
};

export const badgeMeta = (code) => STYLE[code] ?? { icon: BadgeCheck, accent: 'text-accent-indigo', tile: 'bg-accent-indigo/10', gradient: 'from-indigo-500/20 to-cyan-500/20' };

export const mockGamificationProfile = {
  points: 1240,
  level: { tier: 4, title: 'Certified Mentor', minPoints: 700, nextMin: null, progressPct: 100 },
  streak: { current: 12, best: 21 },
  rank: { position: 3, total: 128 },
  badges: BADGES.map((b, i) => ({
    ...b,
    unlocked: i !== 4,
    unlockedAt: i === 4 ? null : new Date(Date.now() - (88 - i * 12) * 24 * 60 * 60 * 1000).toISOString(),
  })),
};

export const mockLeaderboard = [
  { rank: 1, id: 'lb-1', name: 'Sofia Reyes', location: 'Madrid, Spain', points: 2150, badges: 6, gradient: 'from-indigo-500 to-cyan-500', initials: 'SR', isMe: false },
  { rank: 2, id: 'lb-2', name: 'Kenji Tanaka', location: 'Tokyo, Japan', points: 1810, badges: 5, gradient: 'from-violet-500 to-fuchsia-500', initials: 'KT', isMe: false },
  { rank: 3, id: 'lb-3', name: 'Aarav Mehta', location: 'Bengaluru, India', points: 1240, badges: 5, gradient: 'from-emerald-500 to-teal-500', initials: 'AM', isMe: true },
  { rank: 4, id: 'lb-4', name: 'Priya Nair', location: 'Singapore', points: 980, badges: 4, gradient: 'from-cyan-500 to-blue-500', initials: 'PN', isMe: false },
  { rank: 5, id: 'lb-5', name: 'Liam Chen', location: 'Seattle, USA', points: 760, badges: 4, gradient: 'from-amber-500 to-orange-500', initials: 'LC', isMe: false },
  { rank: 6, id: 'lb-6', name: 'Maya Patel', location: 'London, UK', points: 540, badges: 3, gradient: 'from-rose-500 to-pink-500', initials: 'MP', isMe: false },
  { rank: 7, id: 'lb-7', name: 'Noah Weber', location: 'Berlin, Germany', points: 315, badges: 2, gradient: 'from-teal-500 to-emerald-500', initials: 'NW', isMe: false },
  { rank: 8, id: 'lb-8', name: 'Zara Ahmed', location: 'Dubai, UAE', points: 120, badges: 1, gradient: 'from-indigo-500 to-violet-500', initials: 'ZA', isMe: false },
];

export default BADGES;