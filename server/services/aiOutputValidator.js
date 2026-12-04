import { AIError } from '../utils/errors.js';

/**
 * AI output is never trusted directly. This module:
 *  1. Parses + repairs the raw LLM text into a plain object.
 *  2. Sanitizes each known schema into a canonical, bounded shape
 *     with safe types and capped list sizes.
 */

const CAPS = {
  strengths: 8,
  missingSkills: 8,
  recommendedSkills: 6,
  improvements: 6,
  whatYouCanTeach: 6,
  whatTheyCanTeachYou: 6,
  agenda: 6,
  resources: 4,
  roadmap: 40,
};

const PRIORITIES = new Set(['low', 'medium', 'high']);

/* ------------------------------ parsing ------------------------------ */

const stripFences = (text) => text.replace(/```(?:json)?/gi, '').trim();

const isolateJsonObject = (text) => {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) return text;
  return text.slice(start, end + 1);
};

const repair = (text) =>
  text
    .replace(/,\s*([}\]])/g, '$1') // trailing commas
    .replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":'); // unquoted keys

/**
 * Turn raw model output into a plain object or throw AIError.
 */
export function extractAiJson(raw) {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new AIError('OpenAI returned an unparseable response.', 502);
  }

  const cleaned = isolateJsonObject(stripFences(raw));

  try {
    const parsed = JSON.parse(cleaned);
    return toPlainObject(parsed);
  } catch {
    try {
      const repaired = JSON.parse(repair(cleaned));
      return toPlainObject(repaired);
    } catch {
      throw new AIError('OpenAI returned malformed JSON. The result was rejected.', 502);
    }
  }
}

const toPlainObject = (value) => {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  throw new AIError('OpenAI returned an unexpected payload shape.', 502);
};

/* ---------------------------- primitives ----------------------------- */

const asString = (value, max = 500) =>
  typeof value === 'string' ? value.trim().slice(0, max) : typeof value === 'number' ? String(value).slice(0, max) : '';

const asStringArray = (value, max) =>
  Array.isArray(value)
    ? value.map((v) => asString(v, 200)).filter(Boolean).slice(0, max)
    : [];

const asInt = (value, min, max, fallback) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
};

const nameReason = (item) =>
  typeof item === 'string'
    ? { name: asString(item, 120), reason: '' }
    : item && typeof item === 'object'
      ? { name: asString(item.name, 120), reason: asString(item.reason, 300) }
      : { name: '', reason: '' };

/* ---------------------------- sanitizers ----------------------------- */

export function sanitizeAnalyzeSkills(raw) {
  return {
    strengths: Array.isArray(raw?.strengths)
      ? raw.strengths.map(nameReason).filter((s) => s.name).slice(0, CAPS.strengths)
      : [],
    missingSkills: asStringArray(raw?.missingSkills, CAPS.missingSkills),
    recommendedSkills: Array.isArray(raw?.recommendedSkills)
      ? raw.recommendedSkills
          .map((r) => ({
            skill: asString(typeof r === 'string' ? r : r?.skill, 120),
            reason: asString(typeof r === 'string' ? '' : r?.reason, 300),
            priority: PRIORITIES.has(r?.priority) ? r.priority : 'medium',
          }))
          .filter((r) => r.skill)
          .slice(0, CAPS.recommendedSkills)
      : [],
    improvements: Array.isArray(raw?.improvements)
      ? raw.improvements
          .map((i) => ({
            area: asString(typeof i === 'string' ? i : i?.area, 120),
            suggestion: asString(typeof i === 'string' ? '' : i?.suggestion, 300),
          }))
          .filter((i) => i.area)
          .slice(0, CAPS.improvements)
      : [],
  };
}

export function sanitizeRoadmap(raw) {
  const roadmap = Array.isArray(raw?.roadmap)
    ? raw.roadmap
        .map((entry, index) => ({
          week: asInt(entry?.week ?? index + 1, 1, 52, index + 1),
          focus: asString(entry?.focus, 200),
          topics: asStringArray(entry?.topics, 12),
          projects: asStringArray(entry?.projects, 8),
          practiceTasks: asStringArray(entry?.practiceTasks, 12),
          hoursPerWeek: asInt(entry?.hoursPerWeek, 1, 40, 5),
        }))
        .slice(0, CAPS.roadmap)
    : [];

  roadmap.sort((a, b) => a.week - b.week);

  return {
    summary: asString(raw?.summary, 600),
    estimatedDurationWeeks: asInt(raw?.estimatedDurationWeeks, 1, 52, 12),
    roadmap,
  };
}

export function sanitizeExplainMatch(raw) {
  const session = raw?.suggestedSession && typeof raw.suggestedSession === 'object' ? raw.suggestedSession : {};

  return {
    whyGoodMatch: asString(raw?.whyGoodMatch, 1000),
    whatYouCanTeach: asStringArray(raw?.whatYouCanTeach, CAPS.whatYouCanTeach),
    whatTheyCanTeachYou: asStringArray(raw?.whatTheyCanTeachYou, CAPS.whatTheyCanTeachYou),
    suggestedSession: {
      title: asString(session.title, 160),
      durationMinutes: asInt(session.durationMinutes, 15, 180, 45),
      agenda: asStringArray(session.agenda, CAPS.agenda),
      resources: asStringArray(session.resources, CAPS.resources),
    },
  };
}

const clampChoiceIndex = (index, length) => (length > 0 ? Math.min(Math.max(asInt(index, 0, length - 1, 0), 0), length - 1) : 0);

/**
 * Sanitize the question-generation output into exactly 4 multiple_choice
 * questions (4 choices each, valid correctIndex) and up to 2 practicals.
 * correctIndex stays server-side and is stripped before any client response.
 */
export function sanitizeVerificationQuestions(raw) {
  const mcq = Array.isArray(raw?.multipleChoice) ? raw.multipleChoice : [];
  const practical = Array.isArray(raw?.practical) ? raw.practical : [];

  const multipleChoice = mcq
    .slice(0, 4)
    .map((q) => {
      const choices = (Array.isArray(q?.choices) ? q.choices : [])
        .map((c) => asString(c, 300))
        .filter(Boolean)
        .slice(0, 4);
      return {
        question: asString(q?.question, 400),
        choices,
        correctIndex: clampChoiceIndex(q?.correctIndex, choices.length),
      };
    })
    .filter((q) => q.question && q.choices.length >= 2)
    .slice(0, 4);

  const practicalQuestions = practical
    .slice(0, 2)
    .map((q) => ({
      question: asString(q?.question, 400),
      modelAnswer: asString(q?.modelAnswer, 800),
    }))
    .filter((q) => q.question)
    .slice(0, 2);

  return { multipleChoice, practical: practicalQuestions };
}

export function sanitizeVerificationEvaluation(raw) {
  const scores = Array.isArray(raw?.scores)
    ? raw.scores.map((s) => asInt(s, 0, 100, 0)).slice(0, 4)
    : [];
  return {
    scores,
    feedback: asString(raw?.feedback, 1400),
  };
}