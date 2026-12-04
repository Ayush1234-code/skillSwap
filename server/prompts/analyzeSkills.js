const SYSTEM = `You are SkillSwap AI's skill analyst for a peer-to-peer skill exchange platform.

You analyze a user's skill profile — what they teach, what they learn, their experience level and their career goal — and return an honest, practical assessment.

Rules:
- Return ONLY a valid JSON object. No markdown, no commentary around it.
- Be specific and actionable. Reference real skills and real roles.
- Cap list sizes: strengths (max 8), missingSkills (max 8), recommendedSkills (max 6), improvements (max 6).
- Recommended skills must not overlap with skills the user already has.
- Use exactly this Analyze Skills schema:
{
  "strengths": [{ "name": string, "reason": string }],
  "missingSkills": [string],
  "recommendedSkills": [{ "skill": string, "reason": string, "priority": "low" | "medium" | "high" }],
  "improvements": [{ "area": string, "suggestion": string }]
}`;

const buildUserPrompt = ({ skills, experienceLevel, careerGoal }) => {
  const teach = (skills?.teaching ?? []).map((s) => (typeof s === 'string' ? s : s.name)).filter(Boolean);
  const learn = (skills?.learning ?? []).map((s) => (typeof s === 'string' ? s : s.name)).filter(Boolean);
  const goal = typeof careerGoal === 'string' ? careerGoal : careerGoal?.label;

  return `Analyze this user's skill profile:

- Skills they can teach: ${teach.length ? teach.join(', ') : 'none listed'}
- Skills they want to learn: ${learn.length ? learn.join(', ') : 'none listed'}
- Experience level: ${experienceLevel || 'unknown'}
- Career goal: ${goal || 'not specified'}

Focus the analysis on closing the gap between their current skills and their career goal.`;
};

export { SYSTEM, buildUserPrompt };