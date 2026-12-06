import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';
import User from '../models/User.js';
import { rankMatches } from '../utils/matching.js';
import { notifyUser } from '../services/notificationService.js';
import { createHash, randomBytes } from 'node:crypto';
import { sendPasswordResetEmail, verifySmtpConnection } from '../services/emailService.js';
import { requireFrontendUrl } from '../config/env.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const authPayload = (user) => ({
  token: generateToken(user._id),
  user,
});

const pick = (obj, keys) => {
  const out = {};
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null) out[key] = obj[key];
  }
  return out;
};

/**
 * POST /api/auth/signup
 * Create a new account. Returns a JWT so the client is logged in immediately.
 */
const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (!name?.trim()) {
    return res.status(400).json({ success: false, message: 'Name is required.' });
  }
  if (!email?.trim() || !EMAIL_RE.test(email.trim())) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email.' });
  }
  if (!password || password.length < 8) {
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
  }

  const existing = await User.findOne({ email: email.trim().toLowerCase() });
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
  }

  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    ...pick(req.body, [
      'profilePicture',
      'bio',
      'location',
      'experienceLevel',
      'skillsToTeach',
      'skillsToLearn',
      'careerGoal',
      'availability',
      'interests',
    ]),
  });

  return res.status(201).json({ success: true, data: authPayload(user) });
});

/**
 * POST /api/auth/login
 * Verify email + password and issue a JWT.
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email?.trim() || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  return res.json({ success: true, data: authPayload(user) });
});

const requestPasswordReset = asyncHandler(async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  let frontendUrl;
  try {
    frontendUrl = requireFrontendUrl();
  } catch (error) {
    console.error(`[config] Password reset links unavailable: ${error.message}`);
    return res.status(503).json({ success: false, message: 'Password reset is not configured. Please contact support.' });
  }
  const genericResponse = {
    success: true,
    message: 'Request received. If an account exists and email delivery is available, a reset link will arrive shortly.',
  };

  if (!EMAIL_RE.test(email)) return res.json(genericResponse);

  try {
    await verifySmtpConnection();
  } catch (error) {
    console.error(`[email] SMTP unavailable for password reset: ${error.message}`);
    return res.status(503).json({ success: false, message: 'Password reset email is temporarily unavailable. Please try again later.' });
  }

  const user = await User.findOne({ email });
  if (!user) return res.json(genericResponse);

  const rawToken = randomBytes(32).toString('hex');
  const hashedToken = createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = expiresAt;
  await user.save();

  const resetUrl = `${frontendUrl}/reset-password/${rawToken}`;
  try {
    await sendPasswordResetEmail({ to: user.email, name: user.name, resetUrl, token: rawToken });
  } catch (error) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    console.error(`[email] Password reset email delivery failed: ${error.message}`);
    return res.status(503).json({ success: false, message: 'Password reset email could not be sent. Please try again later.' });
  }

  return res.json(genericResponse);
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password, confirmPassword } = req.body ?? {};
  if (!password || password.length < 8) {
    return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ success: false, message: 'Passwords do not match.' });
  }
  const hashedToken = createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires');
  if (!user) {
    return res.status(400).json({ success: false, message: 'This reset link is invalid or has expired. Request a new one.' });
  }
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  return res.json({ success: true, message: 'Password reset successfully. You can now log in.' });
});

/**
 * GET /api/auth/me
 * Return the authenticated user's full profile. Protected route.
 */
const getMe = asyncHandler(async (req, res) => {
  return res.json({ success: true, data: req.user });
});

/**
 * PUT /api/auth/onboarding
 * Persist the onboarding step (profile, skills, goal, availability) for the
 * authenticated user and return the refreshed profile. Protected route.
 */
const updateOnboarding = asyncHandler(async (req, res) => {
  const updates = pick(req.body ?? {}, [
    'profilePicture',
    'bio',
    'location',
    'experienceLevel',
    'skillsToTeach',
    'skillsToLearn',
    'careerGoal',
    'availability',
    'interests',
  ]);

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ success: false, message: 'No onboarding data provided.' });
  }

  const before = await User.findById(req.user._id).select('skillsToTeach skillsToLearn');

  const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true });

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  notifyNewMatches(before, user).catch((err) => {
    console.error(`[notifications] match notifications failed: ${err.message}`);
  });

  return res.json({ success: true, data: user });
});

/**
 * When a user first adds teach/learn skills, tell their strongest potential
 * matches a new swap partner just arrived. Best-effort only.
 */
const notifyNewMatches = async (before, me) => {
  const hadSkills =
    (before?.skillsToTeach?.length ?? 0) > 0 && (before?.skillsToLearn?.length ?? 0) > 0;
  if (hadSkills) return;

  const myTeach = new Set((me.skillsToTeach ?? []).map((s) => s.name));
  const myLearn = new Set((me.skillsToLearn ?? []).map((s) => s.name));
  if (myTeach.size === 0 && myLearn.size === 0) return;

  const candidates = await User.find({
    _id: { $ne: me._id },
    $or: [
      { 'skillsToTeach.name': { $in: [...myLearn] } },
      { 'skillsToLearn.name': { $in: [...myTeach] } },
    ],
  })
    .select('name skillsToTeach skillsToLearn')
    .limit(100)
    .lean();

  const ranked = candidates
    .map((candidate) => ({ candidate, match: rankMatches(candidate, [me])[0] }))
    .filter(({ match }) => match && match.matchScore >= 55)
    .sort((a, b) => b.match.matchScore - a.match.matchScore)
    .slice(0, 3);

  const teachLine = [...myTeach].slice(0, 3).join(', ');
  const learnLine = [...myLearn].slice(0, 3).join(', ');
  const body =
    myTeach.size > 0 && myLearn.size > 0
      ? `${me.name} can teach ${teachLine} and wants to learn ${learnLine}.`
      : myTeach.size > 0
        ? `${me.name} can teach ${teachLine}.`
        : `${me.name} wants to learn ${learnLine}.`;

  for (const { candidate } of ranked) {
    await notifyUser({
      recipient: candidate._id,
      actor: me._id,
      type: 'match',
      title: `New potential match: ${me.name}`,
      body,
      link: `/profile/${String(me._id)}`,
      data: { fromUserId: String(me._id) },
    });
  }
};

export { signup, login, getMe, updateOnboarding, requestPasswordReset, resetPassword };
