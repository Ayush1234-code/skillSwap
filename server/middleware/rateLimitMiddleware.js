import rateLimit from 'express-rate-limit';

/**
 * Limit expensive AI calls per authenticated user (the routes always run behind
 * `protect`, so the user id is the bucketing key — no IP, no IPv6 bucket bypass).
 * Tunable via AI_RATE_LIMIT_MAX / AI_RATE_LIMIT_WINDOW_MS for tests and prod tuning.
 */
export const aiLimiter = rateLimit({
  windowMs: Number(process.env.AI_RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  limit: Number(process.env.AI_RATE_LIMIT_MAX || 20),
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `user:${req.user?._id ?? 'anonymous'}`,
  handler: (_req, res) =>
    res.status(429).json({ success: false, message: 'Too many AI requests. Please wait a bit and try again.' }),
});

export const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    res.status(429).json({ success: false, message: 'Too many reset requests. Please try again later.' }),
});
