import mongoose from 'mongoose';
import asyncHandler from '../utils/asyncHandler.js';
import { AppError } from '../utils/errors.js';
import User from '../models/User.js';
import { publicUser } from '../utils/matching.js';
import { isUserOnline } from '../config/socket.js';

/**
 * GET /api/users/:id
 * Public profile of another user — no email, no password, no private data.
 */
const getPublicUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid user id.', 400);
  }

  const user = await User.findById(id).select(
    'name profilePicture bio location experienceLevel careerGoal availability skillsToTeach skillsToLearn interests'
  );

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const data = { ...publicUser(user), online: isUserOnline(id) };

  return res.json({ success: true, data });
});

export { getPublicUserById };