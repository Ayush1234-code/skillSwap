import { randomUUID } from 'node:crypto';
import { completeChatJson } from './openaiService.js';
import {
  sanitizeVerificationQuestions,
  sanitizeVerificationEvaluation,
} from './aiOutputValidator.js';
import { AIError } from '../utils/errors.js';
import { scoreToLevel } from '../models/SkillVerification.js';
import * as questionsPrompt from '../prompts/generateVerificationQuestions.js';
import * as evaluatePrompt from '../prompts/evaluateVerification.js';

export const MCQ_COUNT = 4;
export const PRACTICAL_COUNT = 2;
export const MCQ_POINTS = 15;
export const PRACTICAL_POINTS = 20;
export const MAX_SCORE = 100;
export const TIME_LIMIT_SECONDS = 600;
export const GRACE_SECONDS = 60;

const DIFFICULTY_BY_LEVEL = {
  Beginner: 'easy',
  Intermediate: 'medium',
  Advanced: 'hard',
  Expert: 'hard',
};

const hasOpenAI = () => Boolean(process.env.OPENAI_API_KEY);

const makeId = () => randomUUID();

export const difficultyForLevel = (claimedLevel) => DIFFICULTY_BY_LEVEL[claimedLevel] ?? 'medium';

/* ----------------------------- question id ----------------------------- */

const assignIds = (questions) => questions.map((q) => ({ ...q, id: makeId() }));

/* ------------------------------ generation ----------------------------- */

/**
 * Generate a fresh question set. AI when a key is configured, otherwise a
 * deterministic offline bank so the feature stays usable without OpenAI.
 */
export async function generateVerification({ skill, claimedLevel, difficulty }) {
  let questions;

  if (hasOpenAI()) {
    const raw = await completeChatJson({
      system: questionsPrompt.SYSTEM,
      user: questionsPrompt.buildUserPrompt({ skill, claimedLevel, difficulty }),
      maxTokens: 1800,
      temperature: 0.6,
    });

    const sanitized = sanitizeVerificationQuestions(raw);
    questions = [
      ...sanitized.multipleChoice.map((q) => ({ type: 'multiple_choice', ...q })),
      ...sanitized.practical.map((q) => ({ type: 'practical', ...q })),
    ];

    if (questions.length < 3) {
      throw new AIError('The AI generated too few questions. Please try again.', 502);
    }
  } else {
    questions = generateOffline(skill, difficulty);
  }

  return assignIds(questions);
}

/* ------------------------------ evaluation ----------------------------- */

const clampScore = (n) => Math.max(0, Math.min(100, Math.round(n)));

/**
 * Grade a submitted attempt. Scores are ALWAYS computed here from stored
 * reference answers — a client cannot supply a score, only answers.
 */
export async function evaluateVerification(verification, answersById) {
  const questions = verification.questions;

  const mcqQuestions = questions.filter((q) => q.type === 'multiple_choice');
  const practicalQuestions = questions.filter((q) => q.type === 'practical');

  let mcqCorrect = 0;
  mcqQuestions.forEach((q) => {
    const raw = answersById.get(q.id);
    const answer = raw === undefined || raw === null || raw === '' ? null : Number(raw);
    q.userAnswer = answer === null ? '' : String(answer);
    q.isCorrect = answer !== null && answer === q.correctIndex;
    q.points = q.isCorrect ? MCQ_POINTS : 0;
    if (q.isCorrect) mcqCorrect += 1;
  });

  const mcqScore = mcqQuestions.length ? clampScore((mcqCorrect / mcqQuestions.length) * 100) : 0;

  practicalQuestions.forEach((q) => {
    q.userAnswer = answersById.get(q.id) || '';
  });

  const practical = hasOpenAI()
    ? await evaluatePracticalWithAI(verification, mcqQuestions, mcqScore)
    : evaluatePracticalOffline(practicalQuestions, verification.skill);

  practicalQuestions.forEach((q, i) => {
    const s = practical.scores[i] ?? 0;
    q.points = clampScore((s / 100) * PRACTICAL_POINTS);
  });

  const practicalPoints = practicalQuestions.reduce((sum, q) => sum + q.points, 0);
  const practicalScore = practicalQuestions.length
    ? clampScore((practicalPoints / (practicalQuestions.length * PRACTICAL_POINTS)) * 100)
    : 0;

  const earnedScore = questions.reduce((sum, q) => sum + q.points, 0);

  return {
    earnedScore,
    score: clampScore(earnedScore),
    level: scoreToLevel(clampScore(earnedScore)),
    mcqScore,
    practicalScore,
    feedback: practical.feedback,
    verifiedAt: new Date(),
  };
}

const evaluatePracticalWithAI = async (verification, mcqQuestions, mcqScore) => {
  const practicalQuestions = verification.questions.filter((q) => q.type === 'practical');

  const raw = await completeChatJson({
    system: evaluatePrompt.SYSTEM,
    user: evaluatePrompt.buildUserPrompt({
      skill: verification.skill,
      claimedLevel: verification.claimedLevel,
      difficulty: verification.difficulty,
      practicalQuestions,
      mcqSummary: `${mcqScore}/100 (${mcqQuestions.length} multiple choice questions)`,
    }),
    maxTokens: 1200,
    temperature: 0.3,
  });

  const sanitized = sanitizeVerificationEvaluation(raw);
  const scores = sanitized.scores.slice(0, practicalQuestions.length).map(Number);
  while (scores.length < practicalQuestions.length) scores.push(0);

  return {
    scores,
    feedback:
      sanitized.feedback ||
      `Your practical answers were reviewed. Based on your responses you scored ${mcqScore}/100 on the multiple choice section.`,
  };
};

const evaluatePracticalOffline = (practicalQuestions, skill) => {
  const scores = practicalQuestions.map((q) => {
    if (!q.userAnswer) return 0;
    const text = ` ${q.userAnswer.toLowerCase()} `;
    const keywords = OFFLINE_KEYWORDS[q.modelAnswer] ?? [];
    const hits = keywords.filter((k) => text.includes(k));
    if (hits.length === 0) return 25;
    return clampScore((hits.length / keywords.length) * 100);
  });

  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const feedback =
    avg >= 80
      ? `Strong practical answers — you clearly work hands-on with ${skill}. You explained your reasoning and covered the key steps an interviewer would look for.`
      : avg >= 50
        ? `Decent practical answers for ${skill}, but some responses were vague. Be specific about the concrete steps, tools and reasoning you would use.`
        : `Your practical answers for ${skill} were too thin to confirm real experience. Practice explaining your process step by step, and include concrete examples.`;

  return { scores, feedback };
};

/* --------------------------- offline question bank --------------------------- */

const OFFLINE_POOL = {
  easy: {
    mcq: [
      {
        question: 'Which of the following best describes the fundamental purpose of {skill}?',
        choices: [
          'Applying the core concepts of {skill} to produce useful results',
          'Memorizing every command and shortcut in the manual',
          'Only reading tutorials without ever creating anything',
          'Avoiding mistakes by never trying something new',
        ],
        correctIndex: 0,
      },
      {
        question: 'When starting to learn {skill}, which habit most reliably builds competence?',
        choices: [
          'Practicing small, realistic tasks every day',
          'Watching videos but never doing exercises',
          'Copying finished projects without understanding them',
          'Bingeing theory for weeks before touching real work',
        ],
        correctIndex: 0,
      },
      {
        question: 'Which resource is most appropriate for a {skill} beginner?',
        choices: [
          'A structured beginner course with hands-on exercises',
          'A dense reference manual written for experts',
          'Random forum threads without any context',
          'Skipping learning resources entirely',
        ],
        correctIndex: 0,
      },
      {
        question: 'What is the first step in approaching a new {skill} problem?',
        choices: [
          'Clarify the goal, then break the work into small steps',
          'Start typing immediately and hope for the best',
          'Look for the answer online before understanding anything',
          'Ask someone else to do the entire task',
        ],
        correctIndex: 0,
      },
    ],
    practical: [
      {
        question: 'In 2–3 sentences, explain what you would do first when given a brand-new {skill} task, and why.',
        modelAnswer: 'Understand the goal, break the task into small steps, and plan a first attempt.',
      },
      {
        question: 'In 2–3 sentences, describe how you would practice {skill} to improve quickly.',
        modelAnswer: 'Practice consistently, focus on specific weak areas, and learn from feedback.',
      },
    ],
  },
  medium: {
    mcq: [
      {
        question: 'Which approach best handles a {skill} task under real-world constraints?',
        choices: [
          'Plan, implement incrementally, test, then refactor',
          'Write everything at once and never test until the end',
          'Copy the first solution found online unchanged',
          'Keep putting work off until the deadline',
        ],
        correctIndex: 0,
      },
      {
        question: 'When a {skill} solution fails, what is the most reliable debugging order?',
        choices: [
          'Read the error, isolate the failing step, change one thing at a time',
          'Change several things at once and hope it fixes itself',
          'Rewrite everything from scratch immediately',
          'Ignore the error and keep going',
        ],
        correctIndex: 0,
      },
      {
        question: 'Which of these shows deeper {skill} understanding?',
        choices: [
          'Explaining why a solution works and when it breaks',
          'Reciting definitions without applying them',
          'Knowing many tools but not when to use them',
          'Producing output without being able to explain it',
        ],
        correctIndex: 0,
      },
      {
        question: 'What should you check before trusting a {skill} result?',
        choices: [
          'Correctness against a known-good case and edge cases',
          'That it looks reasonable at a glance',
          'That the file finishes on time',
          'Whether the demo mode is enabled',
        ],
        correctIndex: 0,
      },
    ],
    practical: [
      {
        question: 'In 3–4 sentences, explain how you would debug a failing {skill} result step by step.',
        modelAnswer: 'Read the error, isolate the failing step, and test one change at a time.',
      },
      {
        question: 'In 3–4 sentences, explain how you know a {skill} result is correct.',
        modelAnswer: 'Check it against a known-good case and edge cases, then explain why it works.',
      },
    ],
  },
  hard: {
    mcq: [
      {
        question: 'Which practice most clearly distinguishes an expert in {skill}?',
        choices: [
          'Reasoning about trade-offs and failure modes before writing anything',
          'Knowing the most obscure commands by heart',
          'Producing results fastest without any planning',
          'Never making mistakes because the work is trivial',
        ],
        correctIndex: 0,
      },
      {
        question: 'When optimizing a {skill} workflow, the best first move is to…',
        choices: [
          'Measure before changing; optimize the measured bottleneck',
          'Rewrite the whole workflow without measuring',
          'Optimize the easiest-looking part first',
          'Add more tools and layers first',
        ],
        correctIndex: 0,
      },
      {
        question: 'Which statement about expert-level {skill} work is accurate?',
        choices: [
          'Good solutions degrade gracefully and document their constraints',
          'Experts never need to review or test their own work',
          'The most complex solution is always the best',
          'Edge cases are never worth handling',
        ],
        correctIndex: 0,
      },
      {
        question: 'How should an expert validate a {skill} design?',
        choices: [
          'Stress it against edge cases, then have it peer-reviewed',
          'Hope it loads correctly in the demo',
          'Assume correctness because the plan looked good',
          'Ship it silently and wait for complaints',
        ],
        correctIndex: 0,
      },
    ],
    practical: [
      {
        question: 'In 3–5 sentences, describe how you would approach an unfamiliar, high-stakes {skill} task.',
        modelAnswer: 'Measure before optimizing, reason about trade-offs, and design so failures degrade gracefully.',
      },
      {
        question: 'In 3–5 sentences, explain how an expert validates a critical {skill} decision.',
        modelAnswer: 'Stress it against edge cases, get peer review, and document constraints and assumptions.',
      },
    ],
  },
};

const OFFLINE_KEYWORDS = {
  'Understand the goal, break the task into small steps, and plan a first attempt.': [
    'understand',
    'goal',
    'break',
    'small steps',
    'plan',
  ],
  'Practice consistently, focus on specific weak areas, and learn from feedback.': [
    'practice',
    'consistent',
    'weak',
    'feedback',
  ],
  'Read the error, isolate the failing step, and test one change at a time.': [
    'error',
    'isolate',
    'step',
    'one change',
    'test',
  ],
  'Check it against a known-good case and edge cases, then explain why it works.': [
    'known',
    'edge cases',
    'explain',
    'works',
  ],
  'Measure before optimizing, reason about trade-offs, and design so failures degrade gracefully.': [
    'measure',
    'optimiz',
    'trade-off',
    'graceful',
    'fail',
  ],
  'Stress it against edge cases, get peer review, and document constraints and assumptions.': [
    'edge cases',
    'review',
    'document',
    'constraint',
    'assumption',
  ],
};

const fillSkill = (text, skill) => text.split('{skill}').join(skill);

const generateOffline = (skill, difficulty) => {
  const pool = OFFLINE_POOL[difficulty] ?? OFFLINE_POOL.medium;

  const mcq = pool.mcq.map((q) => ({
    type: 'multiple_choice',
    question: fillSkill(q.question, skill),
    choices: q.choices.map((c) => fillSkill(c, skill)),
    correctIndex: q.correctIndex,
    modelAnswer: '',
  }));

  const practical = pool.practical.map((q) => ({
    type: 'practical',
    question: fillSkill(q.question, skill),
    modelAnswer: fillSkill(q.modelAnswer, skill),
  }));

  return [...mcq, ...practical];
};