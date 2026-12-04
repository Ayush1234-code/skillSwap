import Session from '../models/Session.js';
import Message from '../models/Message.js';
import ActivityLog from '../models/ActivityLog.js';
import User from '../models/User.js';
import { rankMatches } from '../utils/matching.js';
import { getAnalyticsSummary } from './analyticsService.js';
import { BADGE_DEFS, evaluateBadges, getGamification } from './gamificationService.js';

const WEEK_TARGET_HOURS = 4;
const MATCH_SCORE_MIN = 50; // "meaningful" matches for the stat card
const SMART_MATCH_MIN = 30; // lowest score shown on the dashboard
const SMART_MATCH_LIMIT = 3;
const RECENT_LIMIT = 6;

const names = (skills = []) => skills.map((s) => s?.name).filter(Boolean);

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

const timeAgo = (value) => {
  const date = new Date(value);
  const mins = Math.floor((Date.now() - date.getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const fmtTime = (value) =>
  new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(new Date(value));

const describeWhen = (startsAt) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(startsAt);
  const day = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const diffDays = Math.round((day.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
  const at = fmtTime(startsAt);
  if (diffDays === 0) return `Today · ${at}`;
  if (diffDays === 1) return `Tomorrow · ${at}`;
  return `${start.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · ${at}`;
};

const pctOfTarget = (hours) => Math.max(0, Math.min(100, Math.round((hours / WEEK_TARGET_HOURS) * 100)));

function toMatchCard(m) {
  const user = m.user;
  const teaches = names(user.skillsToTeach);
  const wants = names(user.skillsToLearn);
  const mutual = [
    ...(m.matchedSkills?.theyCanTeachYou ?? []),
    ...(m.matchedSkills?.youCanTeachThem ?? []),
  ].filter((v, i, arr) => arr.indexOf(v) === i);

  return {
    id: String(user.id),
    name: user.name,
    role: user.careerGoal?.label || (teaches.length ? 'Skill Swapper' : 'Member'),
    location: user.location ?? '',
    matchPct: m.matchScore,
    avatar: { gradient: 'from-indigo-500 to-cyan-500', initials: initials(user.name) },
    online: false,
    teaches,
    wants,
    summary: user.bio || (m.reasons ?? []).join(' ') || 'Potential skill swap partner.',
  };
}

function toActivityItem(log, partnerName) {
  const skill = log.skill || '';
  const meta = log.meta ?? {};
  const base = { id: String(log._id), time: timeAgo(log.createdAt), _at: new Date(log.createdAt).getTime() };
  switch (log.type) {
    case 'session_accepted':
      return {
        ...base,
        type: 'connection',
        title: `Connected with ${partnerName || 'a new partner'}`,
        detail: skill ? `Skill swap: ${skill}` : 'Skill swap matched',
      };
    case 'session_learning':
      return {
        ...base,
        type: 'session',
        title: `Completed learning session · ${skill || 'skill'}`,
        detail: `${log.durationMinutes || 0} min · +${log.points || 0} pts`,
      };
    case 'session_teaching':
      return {
        ...base,
        type: 'session',
        title: `Completed teaching session · ${skill || 'skill'}`,
        detail: `${log.durationMinutes || 0} min · +${log.points || 0} pts`,
      };
    case 'verification_completed':
      return {
        ...base,
        type: 'achievement',
        title: `Verified: ${skill || 'a skill'}`,
        detail: `Level ${meta.level ?? 'Certified'} · +${log.points || 0} pts`,
      };
    case 'goal_completed':
      return {
        ...base,
        type: 'achievement',
        title: `Goal completed: ${meta.label || 'a goal'}`,
        detail: `+${log.points || 0} pts`,
      };
    default:
      return {
        ...base,
        type: 'achievement',
        title: `${log.type}${skill ? ` · ${skill}` : ''}`,
        detail: `+${log.points || 0} pts`,
      };
  }
}

function toBadgeActivity(badge, name) {
  return {
    id: `badge:${badge.code}`,
    type: 'achievement',
    title: `Earned badge: ${name}`,
    detail: BADGE_DEFS[badge.code]?.category ?? 'Achievement',
    time: timeAgo(badge.unlockedAt),
    _at: new Date(badge.unlockedAt).getTime(),
  };
}

export async function getDashboard(userId) {
  const meId = String(userId);

  const [analytics, me, gamification, activeActivity] = await Promise.all([
    getAnalyticsSummary(userId),
    User.findById(userId).select('name location bio careerGoal skillsToTeach skillsToLearn').lean(),
    (async () => {
      await evaluateBadges(userId);
      return getGamification(userId);
    })(),
    ActivityLog.find({ user: userId }).sort({ createdAt: -1 }).limit(40).select('type points skill durationMinutes meta eventKey createdAt').lean(),
  ]);

  const teachSkills = names(me?.skillsToTeach);
  const learnSkills = names(me?.skillsToLearn);

  /* ------------------------------ matches ------------------------------ */
  const myTeach = new Set(teachSkills);
  const myLearn = new Set(learnSkills);
  let matchCount = 0;
  let smartMatches = [];

  if (myTeach.size || myLearn.size) {
    const candidates = await User.find({
      _id: { $ne: userId },
      $or: [
        { 'skillsToTeach.name': { $in: [...myLearn] } },
        { 'skillsToLearn.name': { $in: [...myTeach] } },
      ],
    })
      .select('name profilePicture bio location experienceLevel skillsToTeach skillsToLearn careerGoal availability')
      .limit(100)
      .lean();

    const ranked = rankMatches(me, candidates);
    matchCount = ranked.filter((m) => m.matchScore >= MATCH_SCORE_MIN).length;
    smartMatches = ranked
      .filter((m) => m.matchScore >= SMART_MATCH_MIN)
      .slice(0, SMART_MATCH_LIMIT)
      .map(toMatchCard);
  }

  /* --------------------------- today's plan --------------------------- */
  const now = new Date();
  const nextSession = (
    await Session.find({
      $or: [{ requester: userId }, { peer: userId }],
      status: 'ACCEPTED',
      startsAt: { $gte: now },
    })
      .sort({ startsAt: 1 })
      .limit(1)
      .populate('requester', 'name')
      .populate('peer', 'name')
      .lean()
  )[0];

  const upcomingSession = nextSession
    ? {
        skill: nextSession.skill,
        partner:
          String(nextSession.requester._id) === meId ? nextSession.peer.name : nextSession.requester.name,
        time: describeWhen(nextSession.startsAt),
        duration: `${nextSession.durationMinutes} min`,
        type: 'Video call',
      }
    : null;

  const learningMinutesBySkill = new Map();
  for (const log of activeActivity) {
    if (log.type === 'session_learning' && log.skill) {
      learningMinutesBySkill.set(
        log.skill,
        (learningMinutesBySkill.get(log.skill) ?? 0) + (log.durationMinutes ?? 0)
      );
    }
  }

  const learnedSort = [...(me?.skillsToLearn ?? [])].sort((a, b) => (b.progress ?? 0) - (a.progress ?? 0));
  const topLearn = learnedSort[0];
  const mostPracticedSkill =
    [...learningMinutesBySkill.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const focusSkill = topLearn?.name ?? mostPracticedSkill ?? null;

  const weekHours = analytics.weekly.reduce((sum, d) => sum + (d.hours ?? 0), 0);

  const learningTask = focusSkill
    ? {
        skill: focusSkill,
        title: `Keep sharpening ${focusSkill}`,
        minutes: `${learningMinutesBySkill.get(focusSkill) ?? 0} min`,
        progress: topLearn?.progress ?? 0,
      }
    : null;

  const goalLabel = me?.careerGoal?.label || focusSkill || 'Weekly practice';
  const practiceGoal = {
    skill: me?.careerGoal?.custom ? 'Your goal' : goalLabel,
    title: me?.careerGoal?.id ? 'Reach your career goal' : 'Hit your weekly practice target',
    minutes: `${Math.round(weekHours * 60)} min`,
    progress: pctOfTarget(weekHours),
  };

  /* --------------------------- recent activity --------------------------- */
  const peerIds = [
    ...new Set(
      activeActivity
        .filter((log) => log.meta?.peerId)
        .map((log) => log.meta.peerId)
    ),
  ];
  const peerDocs = peerIds.length
    ? await User.find({ _id: { $in: peerIds } }).select('name').lean()
    : [];
  const nameById = new Map(peerDocs.map((u) => [String(u._id), u.name]));

  const events = activeActivity.map((log) => toActivityItem(log, nameById.get(String(log.meta?.peerId))));
  for (const badge of gamification.badges) {
    if (badge.unlocked && badge.unlockedAt) {
      events.push(toBadgeActivity(badge, BADGE_DEFS[badge.code]?.name ?? badge.code));
    }
  }
  events.sort((a, b) => b._at - a._at);
  const recentActivity = events.slice(0, RECENT_LIMIT).map(({ _at, ...item }) => item);

  /* ------------------------------ ai copy ------------------------------ */
  const streakCurrent = gamification.streak?.current ?? 0;
  const aiParts = [];
  if (upcomingSession) {
    aiParts.push(
      `Your next session — ${upcomingSession.skill} with ${upcomingSession.partner} — is ${upcomingSession.time}.`
    );
  }
  if (matchCount > 0) {
    aiParts.push(`${matchCount} new matches are ready to review.`);
  }
  if (weekHours > 0) {
    aiParts.push(`You've put in ${weekHours}h of practice this week.`);
  }
  if (streakCurrent > 1) {
    aiParts.push(`Keep it up and you'll extend your ${streakCurrent}-day streak.`);
  }

  const aiWelcome = {
    title:
      streakCurrent >= 2 ? `Day ${streakCurrent} — keep it rolling! 🔥` : analytics.completedSessions > 0 ? 'Nice momentum! 🌱' : 'Welcome! 🌱',
    message:
      aiParts.join(' ') ||
      'Add your skills and book a first swap — every number on this page updates live from your real activity. No guesses, no filler.',
  };

  const aiInsights = [];
  if (analytics.completedSessions > 0) {
    const avg = analytics.fourWeekAvg ?? 0;
    aiInsights.push({
      text:
        avg < WEEK_TARGET_HOURS
          ? `You're averaging ${avg}h of practice a week, with a ${WEEK_TARGET_HOURS}h weekly goal. One more completed session this week would close the gap.`
          : `You're averaging ${avg}h a week — past the ${WEEK_TARGET_HOURS}h goal. Maintaining this keeps your streak and level climbing.`,
    });
  }
  if (focusSkill) {
    const progress = topLearn?.progress ?? 0;
    aiInsights.push({
      text: `Your focus skill ${focusSkill} is at ${progress}% in your profile. Completing sessions for it counts toward ${analytics.skillsLearned || 'your first'} learned skill${progress === 0 ? ' and moves the progress bar automatically' : ''}.`,
    });
  }
  if (matchCount > 0) {
    const top = smartMatches[0];
    aiInsights.push({
      text: top
        ? `${top.name} is your strongest match right now (${top.matchPct}%). A quick swap with them is the fastest path to your ${goalLabel.toLowerCase()}.`
        : `${matchCount} people are a good fit for a skill swap — connect with one to start earning points.`,
    });
  }
  if (!aiInsights.length) {
    aiInsights.push({
      text: 'This is the start of your journey. Add the skills you can teach and want to learn, then book a first session — everything here will react live.',
    });
  }

  /* ------------------------------ stats ------------------------------ */
  const weeklyTeaching = analytics.weekly.reduce((sum, d) => sum + (d.hours ?? 0), 0) > 0;
  const stats = [
    {
      id: 'teaching',
      label: 'Skills Teaching',
      value: String(teachSkills.length),
      detail: teachSkills.length ? `${teachSkills.slice(0, 2).join(' · ')}${teachSkills.length > 2 ? ` · +${teachSkills.length - 2} more` : ''}` : 'Add skills in onboarding',
      icon: 'PenTool',
      accent: 'indigo',
      change: teachSkills.length ? `+${teachSkills.length}` : '+0',
      positive: true,
    },
    {
      id: 'learning',
      label: 'Skills Learning',
      value: String(learnSkills.length),
      detail: learnSkills.length ? `${learnSkills.slice(0, 2).join(' · ')}${learnSkills.length > 2 ? ` · +${learnSkills.length - 2} more` : ''}` : 'Add skills in onboarding',
      icon: 'BookOpen',
      accent: 'cyan',
      change: learnSkills.length ? `+${learnSkills.length}` : '+0',
      positive: true,
    },
    {
      id: 'matches',
      label: 'New Matches',
      value: String(matchCount),
      detail: matchCount ? 'Ready for you to review' : 'Complete your skills to see matches',
      icon: 'Compass',
      accent: 'violet',
      change: `+${matchCount}`,
      positive: true,
    },
    {
      id: 'streak',
      label: 'Learning Streak',
      value: String(streakCurrent),
      detail: `${streakCurrent}d · best ${gamification.streak?.best ?? 0}`,
      icon: 'Flame',
      accent: 'amber',
      change: weeklyTeaching && streakCurrent > 0 ? '🔥' : 'Start today',
      positive: true,
    },
  ];

  const learningProgress = analytics.monthly.map((week, i) => ({
    week: `W${i + 1}`,
    progress: pctOfTarget(week.hours ?? 0),
    target: 100,
  }));

  return {
    stats,
    aiWelcome,
    aiInsights,
    smartMatches,
    todaysPlan: { upcomingSession, learningTask, practiceGoal },
    weeklyActivity: analytics.weekly,
    learningProgress,
    recentActivity,
    analytics: {
      learningHours: analytics.learningHours,
      teachingHours: analytics.teachingHours,
      totalHours: analytics.totalHours,
      completedSessions: analytics.completedSessions,
      skillsLearned: analytics.skillsLearned,
      verifiedSkills: analytics.verifiedSkills,
      fourWeekAvg: analytics.fourWeekAvg,
    },
  };
}

export async function getDashboardShell(userId) {
  const [gamification, unreadMessages, newActivity] = await Promise.all([
    (async () => {
      await evaluateBadges(userId);
      return getGamification(userId);
    })(),
    Message.countDocuments({ receiver: userId, read: false }),
    ActivityLog.countDocuments({ user: userId }),
  ]);

  const unlockedBadges = gamification.badges.filter((b) => b.unlocked).length;

  return {
    level: {
      tier: gamification.level.tier,
      title: gamification.level.title,
    },
    streak: gamification.streak.current,
    points: gamification.points,
    unreadMessages,
    unlockedBadges,
    hasActivity: newActivity > 0,
  };
}