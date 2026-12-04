import Session from '../models/Session.js';
import SkillVerification from '../models/SkillVerification.js';
import { dayKey } from './gamificationService.js';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEK_TARGET_HOURS = 4;

const round1 = (n) => Math.round((n + Number.EPSILON) * 10) / 10;

const startOfWeek = (value) => {
  const d = new Date(value);
  const day = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
};

const monthLabel = (date) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);

/**
 * Analytics for a single user, derived server-side from completed sessions and
 * verifications. Nothing here is client-supplied, so numbers cannot be gamed.
 */
export async function getAnalyticsSummary(userId) {
  const [sessions, verifiedSkills] = await Promise.all([
    Session.find({ $or: [{ requester: userId }, { peer: userId }], status: 'COMPLETED' })
      .select('startsAt durationMinutes requester peer skill')
      .lean(),
    SkillVerification.find({ user: userId, status: 'COMPLETED' }).distinct('skill'),
  ]);

  let learningHours = 0;
  let teachingHours = 0;
  const learnedSkills = new Set(verifiedSkills ?? []);

  const days = {};
  const weeks = {};

  for (const session of sessions) {
    const hours = session.durationMinutes / 60;
    const sessionsCount = 1;
    const isRequester = String(session.requester) === String(userId);

    if (isRequester) {
      learningHours += hours;
      if (session.skill) learnedSkills.add(session.skill);
    } else {
      teachingHours += hours;
    }

    const dayK = dayKey(session.startsAt);
    days[dayK] = days[dayK] ?? { hours: 0, sessions: 0 };
    days[dayK].hours += hours;
    days[dayK].sessions += sessionsCount;

    const weekK = dayKey(startOfWeek(session.startsAt));
    weeks[weekK] = weeks[weekK] ?? { hours: 0, sessions: 0 };
    weeks[weekK].hours += hours;
    weeks[weekK].sessions += sessionsCount;
  }

  // Last 7 days (Mon-independent: trailing 7 days)
  const weekly = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    day.setHours(0, 0, 0, 0);
    const slot = days[dayKey(day)] ?? { hours: 0, sessions: 0 };
    weekly.push({
      day: DAY_NAMES[day.getDay()],
      hours: round1(slot.hours),
      sessions: slot.sessions,
    });
  }

  // Last 8 weeks (Monday-based)
  const currentWeekStart = startOfWeek(new Date());
  const monthly = [];
  for (let i = 7; i >= 0; i -= 1) {
    const weekStart = new Date(currentWeekStart.getTime() - i * 7 * 24 * 60 * 60 * 1000);
    const slot = weeks[dayKey(weekStart)] ?? { hours: 0, sessions: 0 };
    monthly.push({
      label: monthLabel(weekStart),
      hours: round1(slot.hours),
      sessions: slot.sessions,
      target: WEEK_TARGET_HOURS,
    });
  }

  const withHours = monthly.filter((w) => w.hours > 0);
  const fourWeekAvg = withHours.length
    ? round1(
        withHours
          .slice(-4)
          .reduce((sum, w) => sum + w.hours, 0) / Math.min(withHours.slice(-4).length, 4)
      )
    : 0;

  return {
    learningHours: round1(learningHours),
    teachingHours: round1(teachingHours),
    totalHours: round1(learningHours + teachingHours),
    completedSessions: sessions.length,
    skillsLearned: learnedSkills.size,
    verifiedSkills: verifiedSkills?.length ?? 0,
    weekly,
    monthly,
    fourWeekAvg,
  };
}