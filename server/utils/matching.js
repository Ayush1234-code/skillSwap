import { EXPERIENCE_LEVELS } from '../models/User.js';

// Score weights (sum = 100)
const WEIGHTS = {
  skill: 50, // mutual skill exchange
  experience: 15,
  availability: 15,
  goal: 10, // career goal / interest similarity
  location: 10,
};

const LEVEL_RANK = Object.fromEntries(EXPERIENCE_LEVELS.map((level, i) => [level, i]));

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SLOT_LABELS = { morning: 'mornings', afternoon: 'afternoons', evening: 'evenings' };

const namesOf = (skills = []) => skills.map((s) => s?.name).filter(Boolean);

const firstWord = (name = '') => name.trim().split(/\s+/)[0] ?? '';

const union = (arrA, arrB) => [...new Set([...(arrA ?? []), ...(arrB ?? [])])];

// Proportion of a preferred set covered by a provided set (null when either side is unknown)
const overlapRatio = (mine, theirs) => {
  if (!mine?.length || !theirs?.length) return null;
  const mySet = new Set(mine);
  return mySet.size === 0 ? 0 : theirs.filter((x) => mySet.has(x)).length / mySet.size;
};

/**
 * 1. Mutual skill exchange (50%).
 * Rewards both directions: they teach you AND you teach them.
 */
export function mutualSkillExchange(me, other) {
  const myLearn = new Set(namesOf(me.skillsToLearn));
  const myTeach = new Set(namesOf(me.skillsToTeach));
  const theyCanTeachYou = namesOf(other.skillsToTeach).filter((s) => myLearn.has(s));
  const youCanTeachThem = namesOf(other.skillsToLearn).filter((s) => myTeach.has(s));

  const teachYouCoverage = overlapRatio(namesOf(me.skillsToLearn), namesOf(other.skillsToTeach));
  const teachThemCoverage = overlapRatio(namesOf(other.skillsToLearn), namesOf(me.skillsToTeach));

  const completeness = ((teachYouCoverage ?? 0) + (teachThemCoverage ?? 0)) / 2;
  const bothDirections = theyCanTeachYou.length > 0 && youCanTeachThem.length > 0;

  // True mutual swap tops out near 50, one-way matches cap around half of the 50.
  const score = Math.round(Math.min(WEIGHTS.skill, WEIGHTS.skill * completeness * (bothDirections ? 1.25 : 0.55)));

  return { score, theyCanTeachYou, youCanTeachThem, completeness, bothDirections };
}

/**
 * 2. Experience compatibility (15%). Closer levels are more compatible.
 */
export function experienceCompatibility(me, other) {
  const a = LEVEL_RANK[me.experienceLevel] ?? 1;
  const b = LEVEL_RANK[other.experienceLevel] ?? 1;
  const diff = Math.abs(a - b);
  return { score: Math.round(WEIGHTS.experience * (1 - diff / 3)) };
}

/**
 * 3. Availability overlap (15%). Days 50%, time slots 30%, hours/week 20%.
 */
export function availabilityOverlap(me, other) {
  const my = me.availability ?? {};
  const their = other.availability ?? {};

  const dayRatio = overlapRatio(my.days, their.days);
  const slotRatio = overlapRatio(my.slots, their.slots);

  const myHours = typeof my.hours === 'number' ? my.hours : null;
  const theirHours = typeof their.hours === 'number' ? their.hours : null;
  const hourSimilarity =
    myHours === null || theirHours === null ? 0.5 : 1 - Math.min(Math.abs(myHours - theirHours) / 19, 1);

  const combined =
    (dayRatio ?? 0.5) * 0.5 + (slotRatio ?? 0.5) * 0.3 + hourSimilarity * 0.2;

  return { score: Math.round(WEIGHTS.availability * combined), dayRatio, slotRatio };
}

/**
 * 4. Career goal / interest similarity (10%). Shared goal (5) + shared learning interests (5).
 */
export function goalAndInterestSimilarity(me, other) {
  const mine = me.careerGoal ?? {};
  const theirs = other.careerGoal ?? {};

  let goalScore = 0;
  if (mine.id && theirs.id && mine.id === theirs.id) goalScore = 5;
  else if ((mine.id && theirs.id) || (mine.label && theirs.label)) goalScore = 2;
  else if (mine.id || mine.label) goalScore = 1;

  const myCats = new Set((me.skillsToLearn ?? []).map((s) => s?.category).filter(Boolean));
  const theirCats = new Set((other.skillsToLearn ?? []).map((s) => s?.category).filter(Boolean));
  let interestScore = 2.5;
  if (myCats.size > 0 && theirCats.size > 0) {
    const inter = [...myCats].filter((c) => theirCats.has(c)).length;
    const jaccard = inter / union([...myCats], [...theirCats]).length;
    interestScore = 5 * jaccard;
  }

  return { score: Math.round(goalScore + interestScore), goalScore, interestScore };
}

/**
 * 5. Location preference (10%). Exact match is best; shared city/country tokens help; unknown is neutral.
 */
export function locationPreference(me, other) {
  const a = (me.location ?? '').toLowerCase().trim();
  const b = (other.location ?? '').toLowerCase().trim();

  if (!a || !b) return 5;
  if (a === b) return 10;

  const tokens = (s) => new Set(s.split(/[\s,]+/).filter(Boolean));
  const shared = [...tokens(a)].filter((t) => tokens(b).has(t)).length;
  return shared > 0 ? Math.min(10, 5 + shared * 1.5) : 2;
}

/**
 * Full scoring for one candidate. Returns score, breakdown, matched skills and human-readable reasons.
 */
export function scoreMatch(me, other) {
  const skill = mutualSkillExchange(me, other);
  const experience = experienceCompatibility(me, other);
  const availability = availabilityOverlap(me, other);
  const goal = goalAndInterestSimilarity(me, other);
  const location = locationPreference(me, other);

  const matchScore = Math.round(
    Math.max(0, Math.min(100, skill.score + experience.score + availability.score + goal.score + location))
  );

  const reasons = [];

  if (skill.theyCanTeachYou.length > 0 && skill.youCanTeachThem.length > 0) {
    reasons.push(
      `${other.name} can teach you ${skill.theyCanTeachYou.join(', ')} while you can teach ${firstWord(other.name)} ${skill.youCanTeachThem.join(', ')} — a true skill swap.`
    );
  } else if (skill.theyCanTeachYou.length > 0) {
    reasons.push(`${other.name} can teach you ${skill.theyCanTeachYou.join(', ')}.`);
  } else if (skill.youCanTeachThem.length > 0) {
    reasons.push(`You can teach ${firstWord(other.name)} ${skill.youCanTeachThem.join(', ')}.`);
  }

  if (availability.dayRatio !== null && availability.dayRatio > 0) {
    const labels = (other.availability?.days ?? [])
      .filter((d) => (me.availability?.days ?? []).includes(d))
      .map((d) => DAY_NAMES[d]);
    const slotLabel = Object.keys(other.availability?.slots ?? {})
      .filter((s) => (me.availability?.slots ?? []).includes(s))
      .map((s) => SLOT_LABELS[s]);
    reasons.push(`Your availability overlaps on ${labels.length} day${labels.length === 1 ? '' : 's'}${slotLabel.length ? ` (${slotLabel.join(', ')})` : ''}.`);
  }

  if (experience.score >= 12) {
    reasons.push(`Your experience level (${me.experienceLevel || 'unknown'}) is well aligned with ${firstWord(other.name)}'s (${other.experienceLevel || 'unknown'}).`);
  }

  if (goal.goalScore >= 4) {
    reasons.push(`You both share the same career goal: ${other.careerGoal?.label || other.careerGoal?.id}.`);
  }

  if (location >= 8 && me.location && other.location) {
    reasons.push(`You are both based in ${other.location}.`);
  }

  return {
    matchScore,
    breakdown: {
      skill: skill.score,
      experience: experience.score,
      availability: availability.score,
      goal: goal.score,
      location,
    },
    matchedSkills: {
      theyCanTeachYou: skill.theyCanTeachYou,
      youCanTeachThem: skill.youCanTeachThem,
    },
    reasons,
  };
}

export const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  profilePicture: user.profilePicture ?? '',
  bio: user.bio ?? '',
  location: user.location ?? '',
  experienceLevel: user.experienceLevel ?? 'Beginner',
  careerGoal: user.careerGoal ?? {},
  availability: user.availability ?? { days: [], slots: [], hours: 5 },
  skillsToTeach: user.skillsToTeach ?? [],
  skillsToLearn: user.skillsToLearn ?? [],
});

/**
 * Score all candidates against the current user, sort by highest score, return ranked matches.
 */
export function rankMatches(me, candidates) {
  return candidates
    .map((candidate) => {
      const scored = scoreMatch(me, candidate);
      return { user: publicUser(candidate), ...scored };
    })
    .filter((m) => m.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore || a.user.name.localeCompare(b.user.name));
}