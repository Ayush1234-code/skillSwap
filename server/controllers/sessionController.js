import mongoose from 'mongoose';
import asyncHandler from '../utils/asyncHandler.js';
import { AppError } from '../utils/errors.js';
import Session, { SESSION_STATUSES } from '../models/Session.js';
import User from '../models/User.js';
import { awardActivity, evaluateBadges, POINT_RULES } from '../services/gamificationService.js';
import { notifyUser } from '../services/notificationService.js';
import { sendSessionCancellationEmail, sendSessionMeetingEmail } from '../services/emailService.js';
import {
  cancelCalendarEvent,
  createOrGetMeetEvent,
  getCalendarEventId,
  updateCalendarEventTime,
} from '../services/googleCalendarService.js';

const S = Object.fromEntries(SESSION_STATUSES.map((s) => [s, s]));
const TERMINAL = [S.REJECTED, S.COMPLETED, S.CANCELLED];
const MIN_DURATION = 15;
const MAX_DURATION = 240;
const MAX_MESSAGE = 1000;

const POPULATE = [
  { path: 'requester', select: 'name email profilePicture location' },
  { path: 'peer', select: 'name email profilePicture location' },
];

const personJson = (doc) => ({
  id: String(doc?._id ?? doc),
  name: doc?.name ?? 'Unknown',
  profilePicture: doc?.profilePicture ?? '',
  location: doc?.location ?? '',
});

const toSessionJson = (session) => {
  const startsAt = session.startsAt.getTime();
  return {
    id: String(session._id),
    skill: session.skill,
    category: session.category ?? '',
    startsAt: new Date(startsAt),
    endAt: new Date(startsAt + session.durationMinutes * 60000),
    durationMinutes: session.durationMinutes,
    message: session.message ?? '',
    status: session.status,
    meetingStatus: session.meetingStatus ?? 'NOT_CREATED',
    meetingUrl:
      session.status === S.ACCEPTED && session.meetingStatus === 'READY' ? session.meetingUrl : null,
    feedback: (session.feedback ?? []).map((entry) => ({
      by: String(entry.from),
      rating: entry.rating,
      comment: entry.comment ?? '',
      submittedAt: entry.submittedAt,
    })),
    requester: personJson(session.requester),
    peer: personJson(session.peer),
    history: (session.history ?? []).map((h) => ({
      action: h.action,
      by: String(h.by),
      at: h.at,
    })),
    createdAt: session.createdAt,
  };
};

const isParticipant = (session, userId) =>
  String(session.requester?._id ?? session.requester) === String(userId) ||
  String(session.peer?._id ?? session.peer) === String(userId);

const isRequester = (session, userId) =>
  String(session.requester?._id ?? session.requester) === String(userId);

const parseDurationHour = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
};

const combineDateTime = (date, time) => {
  if (!date || !time) return null;
  const candidate = new Date(`${date}T${time}`);
  return Number.isNaN(candidate.getTime()) ? null : candidate;
};

const resolveStartsAt = ({ startsAt, date, time }) => {
  if (startsAt !== undefined) {
    const candidate = new Date(startsAt);
    return Number.isNaN(candidate.getTime()) ? null : candidate;
  }
  return combineDateTime(date, time);
};

const endOf = (start, durationMinutes) => start.getTime() + durationMinutes * 60000;

/**
 * Gamification/analytics recording must never break the core session flow, so
 * any failure here is logged and swallowed.
 */
const recordGamification = async (work) => {
  try {
    await work();
  } catch (err) {
    console.error(`[gamification] ${err.message}`);
  }
};

/**
 * Notifications never block the session flow either — failures are swallowed.
 */
const recordNotification = async (props) => {
  try {
    await notifyUser({ link: '/sessions', ...props });
  } catch (err) {
    console.error(`[notifications] ${err.message}`);
  }
};

const sendSessionEmails = async (session, { includeMeetLink = false } = {}) => {
  const participants = [session.requester, session.peer];
  await Promise.all(participants.map(async (participant, index) => {
    const partner = participants[index === 0 ? 1 : 0];
    if (!participant?.email) return;
    try {
      await sendSessionMeetingEmail({
        to: participant.email,
        name: participant.name,
        partnerName: partner?.name,
        skill: session.skill,
        startsAt: session.startsAt,
        durationMinutes: session.durationMinutes,
        meetUrl: includeMeetLink ? session.meetingUrl : '',
      });
    } catch (error) {
      console.error(`[email] Session notification failed for session ${session._id}: ${error.message}`);
    }
  }));
};

const notifySessionParticipants = async (session, actorId, { meetingReady = false, linkReadyOnly = false } = {}) => {
  const participants = [session.requester, session.peer];
  const title = linkReadyOnly ? 'Your Google Meet link is ready' : 'Your session is confirmed';
  const body = meetingReady
    ? `${session.skill} is scheduled. Your Google Meet link is ready.`
    : `${session.skill} is scheduled. The Google Meet link is still being prepared; check Sessions shortly.`;

  await Promise.all(participants.map((participant) =>
    recordNotification({
      recipient: String(participant?._id),
      actor: actorId,
      type: 'session',
      title,
      body,
      link: '/sessions',
      data: {
        sessionId: String(session._id),
        skill: session.skill,
        ...(meetingReady ? { meetingUrl: session.meetingUrl } : {}),
      },
    })
  ));

  await sendSessionEmails(session, { includeMeetLink: meetingReady });
};

const ensureSessionMeeting = async (sessionId) => {
  let session = await Session.findById(sessionId).populate(POPULATE);
  if (!session || session.status !== S.ACCEPTED) return { session, ready: false };
  if (session.meetingStatus === 'READY' && session.meetingUrl) return { session, ready: true };

  const eventId = getCalendarEventId(session._id);
  await Session.updateOne(
    { _id: session._id, status: S.ACCEPTED, meetingStatus: { $ne: 'READY' } },
    { $set: { meetingStatus: 'CREATING', calendarEventId: eventId } }
  );

  try {
    const result = await createOrGetMeetEvent({
      sessionId: session._id,
      skill: session.skill,
      startsAt: session.startsAt,
      durationMinutes: session.durationMinutes,
      attendees: [session.requester?.email, session.peer?.email],
      description: `SkillSwap AI session: ${session.skill}`,
    });
    const updated = await Session.findOneAndUpdate(
      { _id: session._id, status: S.ACCEPTED },
      {
        $set: {
          calendarEventId: result.eventId,
          meetingUrl: result.meetUrl,
          meetingStatus: 'READY',
          meetingCreatedAt: new Date(),
        },
      },
      { new: true }
    ).populate(POPULATE);

    if (!updated) {
      await cancelCalendarEvent(result.eventId).catch((error) => {
        console.error(`[calendar] Could not clean up Meet for session ${sessionId}: ${error.message}`);
      });
      return { session: await Session.findById(sessionId).populate(POPULATE), ready: false };
    }
    return { session: updated, ready: true };
  } catch (error) {
    await Session.updateOne(
      { _id: session._id, status: S.ACCEPTED, meetingStatus: { $ne: 'READY' } },
      { $set: { meetingStatus: 'FAILED', calendarEventId: eventId, meetingUrl: '' } }
    );
    console.error(`[calendar] Meet creation failed for session ${sessionId}: ${error.message}`);
    return { session: await Session.findById(sessionId).populate(POPULATE), ready: false };
  }
};

const cancelSessionMeeting = async (session) => {
  if (!session.calendarEventId) {
    session.meetingStatus = 'CANCELLED';
    session.meetingUrl = '';
    await session.save();
    return;
  }
  try {
    await cancelCalendarEvent(session.calendarEventId);
    session.meetingStatus = 'CANCELLED';
    session.meetingUrl = '';
  } catch (error) {
    session.meetingStatus = 'CANCEL_FAILED';
    console.error(`[calendar] Could not cancel Meet for session ${session._id}: ${error.message}`);
  }
  await session.save();
};

const notifySessionCancelled = async (session, actorId) => {
  const participants = [session.requester, session.peer];
  await Promise.all(participants.map(async (participant, index) => {
    const partner = participants[index === 0 ? 1 : 0];
    await recordNotification({
      recipient: String(participant?._id),
      actor: actorId,
      type: 'session',
      title: 'Session cancelled',
      body: `${partner?.name ?? 'Your partner'} cancelled the ${session.skill} session.`,
      link: '/sessions',
      data: { sessionId: String(session._id), skill: session.skill },
    });
    if (participant?.email) {
      try {
        await sendSessionCancellationEmail({
          to: participant.email,
          name: participant.name,
          skill: session.skill,
          startsAt: session.startsAt,
        });
      } catch (error) {
        console.error(`[email] Session cancellation email failed for session ${session._id}: ${error.message}`);
      }
    }
  }));
};

/**
 * True when `userId` already has a live session (status != terminal) whose
 * time range overlaps [startMs, endMs).
 */
const hasOverlap = async (userId, start, durationMinutes, excludeId) => {
  const startMs = start.getTime();
  const endMs = endOf(start, durationMinutes);

  const query = {
    $or: [{ requester: userId }, { peer: userId }],
    status: { $nin: TERMINAL },
    startsAt: { $lt: new Date(endMs) },
  };
  if (excludeId) query._id = { $ne: excludeId };

  const sessions = await Session.find(query).select('startsAt durationMinutes').lean();
  return sessions.some((s) => endOf(s.startsAt, s.durationMinutes) > startMs);
};

/**
 * POST /api/sessions
 * Requester books a learning session with a peer. Only the authenticated user
 * can be the requester; status always starts as PENDING.
 */
const createSession = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const { peerId, skill, category, message } = req.body ?? {};

  if (!peerId || !mongoose.isValidObjectId(peerId)) {
    throw new AppError('A valid peer is required.', 400);
  }
  if (String(peerId) === String(me)) {
    throw new AppError('You cannot book a session with yourself.', 400);
  }

  const peer = await User.findById(peerId).select('name profilePicture location');
  if (!peer) {
    throw new AppError('Peer not found.', 404);
  }

  if (!skill?.trim()) {
    throw new AppError('Skill is required.', 400);
  }
  if (skill.trim().length > 80) {
    throw new AppError('Skill must be at most 80 characters.', 400);
  }

  const rawDuration = parseDurationHour(req.body?.durationMinutes);
  if (!Number.isFinite(rawDuration) || rawDuration < MIN_DURATION || rawDuration > MAX_DURATION) {
    throw new AppError(`Duration must be between ${MIN_DURATION} and ${MAX_DURATION} minutes.`, 400);
  }

  const startsAt = resolveStartsAt(req.body ?? {});
  if (!startsAt || startsAt.getTime() <= Date.now()) {
    throw new AppError('Session must start in the future.', 400);
  }

  const rawMessage = String(message ?? '').trim();
  if (rawMessage.length > MAX_MESSAGE) {
    throw new AppError(`Message must be at most ${MAX_MESSAGE} characters.`, 400);
  }

  if (await hasOverlap(me, startsAt, rawDuration)) {
    throw new AppError('You already have a session at that time.', 409);
  }
  if (await hasOverlap(peerId, startsAt, rawDuration)) {
    throw new AppError(`${peer.name} is unavailable at that time.`, 409);
  }

  const session = await Session.create({
    requester: me,
    peer: peerId,
    skill: skill.trim(),
    category: String(category ?? '').trim(),
    startsAt,
    durationMinutes: rawDuration,
    message: rawMessage,
    status: S.PENDING,
    history: [{ action: 'CREATE', by: me }],
  });

  const created = await Session.findById(session._id).populate(POPULATE);

  recordNotification({
    recipient: peerId,
    actor: me,
    type: 'session',
    title: `${req.user.name} requested a session`,
    body: `They invited you to learn ${skill.trim()} together.`,
    data: { sessionId: String(session._id), skill: skill.trim() },
  });

  return res.status(201).json({
    success: true,
    data: { ...toSessionJson(created), requesterId: String(me) },
    message: 'Session request sent.',
  });
});

/**
 * GET /api/sessions?status=&role=&from=&to=&sort=
 * Sessions the current user participates in, either as requester or peer.
 */
const getSessions = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const { status, role, from, to } = req.query;

  const match = { $or: [{ requester: me }, { peer: me }] };

  if (role === 'requester') {
    delete match.$or;
    match.requester = me;
  } else if (role === 'peer') {
    delete match.$or;
    match.peer = me;
  }

  if (status) {
    const statuses = String(status)
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter((s) => SESSION_STATUSES.includes(s));
    if (statuses.length) match.status = { $in: statuses };
  }

  if (from) {
    const f = new Date(from);
    if (!Number.isNaN(f.getTime())) match.startsAt = { ...(match.startsAt ?? {}), $gte: f };
  }
  if (to) {
    const t = new Date(to);
    if (!Number.isNaN(t.getTime())) match.startsAt = { ...(match.startsAt ?? {}), $lte: t };
  }

  const sort = req.query.sort === 'desc' ? { startsAt: -1 } : { startsAt: 1 };

  const sessions = await Session.find(match).sort(sort).populate(POPULATE);

  const data = sessions.map((session) => ({
    ...toSessionJson(session),
    isRequester: isRequester(session, me),
    isPeer: !isRequester(session, me),
  }));

  return res.json({
    success: true,
    data,
    meta: {
      total: data.length,
    },
  });
});

/**
 * GET /api/sessions/:id
 * Single session — participants only.
 */
const getSessionById = asyncHandler(async (req, res) => {
  const me = req.user._id;

  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid session id.', 400);
  }

  const session = await Session.findById(req.params.id).populate(POPULATE);
  if (!session) {
    throw new AppError('Session not found.', 404);
  }
  if (!isParticipant(session, me)) {
    throw new AppError('You do not have access to this session.', 403);
  }

  return res.json({
    success: true,
    data: {
      ...toSessionJson(session),
      isRequester: isRequester(session, me),
      isPeer: !isRequester(session, me),
    },
  });
});

/**
 * PATCH /api/sessions/:id
 * State transitions + rescheduling.
 *
 * body { action, ... }
 *   accept      — peer only, while PENDING        -> ACCEPTED
 *   reject      — peer only, while PENDING        -> REJECTED
 *   cancel      — either participant, PENDING/ACCEPTED -> CANCELLED
 *   reschedule  — either participant, PENDING/ACCEPTED — updates startsAt/durationMinutes
 *   complete    — either participant, ACCEPTED    -> COMPLETED
 */
const updateSession = asyncHandler(async (req, res) => {
  const me = req.user._id;

  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid session id.', 400);
  }

  let session = await Session.findById(req.params.id).populate(POPULATE);
  if (!session) {
    throw new AppError('Session not found.', 404);
  }
  if (!isParticipant(session, me)) {
    throw new AppError('You do not have access to this session.', 403);
  }

  const body = req.body ?? {};
  const action = String(body.action ?? body.status ?? '').toUpperCase();
  const iAmRequester = isRequester(session, me);
  const iAmPeer = !iAmRequester;

  switch (action) {
    case 'ACCEPT':
      if (!iAmPeer) throw new AppError('Only the peer can accept a session request.', 403);
      if (session.status !== S.PENDING) throw new AppError('This session is no longer pending.', 409);
      session = await Session.findOneAndUpdate(
        { _id: session._id, peer: me, status: S.PENDING },
        {
          $set: {
            status: S.ACCEPTED,
            meetingStatus: 'CREATING',
            calendarEventId: getCalendarEventId(session._id),
          },
          $push: { history: { action: 'ACCEPT', by: me } },
        },
        { new: true }
      ).populate(POPULATE);
      if (!session) throw new AppError('This session is no longer pending.', 409);
      await recordGamification(async () => {
        const sessionId = String(session._id);
        const requesterId = String(session.requester?._id ?? session.requester);
        const peerId = String(session.peer?._id ?? session.peer);
        for (const userId of [requesterId, peerId]) {
          await awardActivity({
            userId,
            type: 'session_accepted',
            points: POINT_RULES.session_accepted,
            eventKey: `connection:${sessionId}:${userId}`,
            skill: session.skill,
            meta: { peerId: String(userId) === requesterId ? peerId : requesterId },
          });
          await evaluateBadges(userId);
        }
      });
      break;

    case 'REJECT':
      if (!iAmPeer) throw new AppError('Only the peer can reject a session request.', 403);
      if (session.status !== S.PENDING) throw new AppError('This session is no longer pending.', 409);
      session.status = S.REJECTED;
      session.history.push({ action: 'REJECT', by: me });
      recordNotification({
        recipient: String(session.requester?._id ?? session.requester),
        actor: String(session.peer?._id ?? session.peer),
        type: 'session',
        title: `${personJson(session.peer).name} declined your session request`,
        body: `They could not make the ${session.skill} session work.`,
        data: { sessionId: String(session._id), skill: session.skill },
      });
      break;

    case 'CANCEL':
      if (![S.PENDING, S.ACCEPTED].includes(session.status)) {
        throw new AppError('Only pending or accepted sessions can be cancelled.', 409);
      }
      session.status = S.CANCELLED;
      session.history.push({ action: 'CANCEL', by: me });
      break;

    case 'COMPLETE':
      if (session.status !== S.ACCEPTED) {
        throw new AppError('Only accepted sessions can be completed.', 409);
      }
      session.status = S.COMPLETED;
      session.history.push({ action: 'COMPLETE', by: me });
      await recordGamification(async () => {
        const sessionId = String(session._id);
        const requesterId = String(session.requester?._id ?? session.requester);
        const peerId = String(session.peer?._id ?? session.peer);
        await awardActivity({
          userId: requesterId,
          type: 'session_learning',
          points: POINT_RULES.session_learning,
          eventKey: `session-learning:${sessionId}:${requesterId}`,
          skill: session.skill,
          durationMinutes: session.durationMinutes,
          role: 'learner',
        });
        await awardActivity({
          userId: peerId,
          type: 'session_teaching',
          points: POINT_RULES.session_teaching,
          eventKey: `session-teaching:${sessionId}:${peerId}`,
          skill: session.skill,
          durationMinutes: session.durationMinutes,
          role: 'teacher',
        });
        await evaluateBadges(requesterId);
        await evaluateBadges(peerId);
      });
      recordNotification({
        recipient: iAmRequester
          ? String(session.peer?._id ?? session.peer)
          : String(session.requester?._id ?? session.requester),
        actor: me,
        type: 'session',
        title: iAmRequester ? `${personJson(session.peer).name} completed the session` : 'Session completed',
        body: `The ${session.skill} session is done — nice work!`,
        data: { sessionId: String(session._id), skill: session.skill },
      });
      break;

    case 'FEEDBACK': {
      if (session.status !== S.COMPLETED) {
        throw new AppError('Feedback is available after the session is completed.', 409);
      }
      const rating = Number(body.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new AppError('Choose a rating from 1 to 5.', 400);
      }
      const comment = String(body.comment ?? '').trim();
      if (comment.length > 500) throw new AppError('Feedback must be at most 500 characters.', 400);
      const existingFeedback = session.feedback.find((entry) => String(entry.from) === String(me));
      if (existingFeedback) {
        existingFeedback.rating = rating;
        existingFeedback.comment = comment;
        existingFeedback.submittedAt = new Date();
      } else {
        session.feedback.push({ from: me, rating, comment });
      }
      session.history.push({ action: 'FEEDBACK', by: me });
      break;
    }

    case 'RESCHEDULE': {
      if (![S.PENDING, S.ACCEPTED].includes(session.status)) {
        throw new AppError('Only pending or accepted sessions can be rescheduled.', 409);
      }
      const hasTime = body.startsAt !== undefined || (body.date !== undefined && body.time !== undefined);
      const hasDuration = body.durationMinutes !== undefined;
      if (!hasTime && !hasDuration) {
        throw new AppError('Provide a new start time and/or duration.', 400);
      }

      let nextStart = session.startsAt;
      if (hasTime) {
        const candidate = resolveStartsAt(body);
        if (!candidate || candidate.getTime() <= Date.now()) {
          throw new AppError('Session must start in the future.', 400);
        }
        nextStart = candidate;
      }

      let nextDuration = session.durationMinutes;
      if (hasDuration) {
        const duration = parseDurationHour(body.durationMinutes);
        if (!Number.isFinite(duration) || duration < MIN_DURATION || duration > MAX_DURATION) {
          throw new AppError(`Duration must be between ${MIN_DURATION} and ${MAX_DURATION} minutes.`, 400);
        }
        nextDuration = duration;
      }

      if (await hasOverlap(me, nextStart, nextDuration, session._id)) {
        throw new AppError('You already have a session at that time.', 409);
      }
      if (await hasOverlap(session.peer._id ?? session.peer, nextStart, nextDuration, session._id)) {
        throw new AppError('Your session partner is unavailable at that time.', 409);
      }

      session.startsAt = nextStart;
      session.durationMinutes = nextDuration;
      session.history.push({ action: 'RESCHEDULE', by: me });
      recordNotification({
        recipient: iAmRequester
          ? String(session.peer?._id ?? session.peer)
          : String(session.requester?._id ?? session.requester),
        actor: me,
        type: 'session',
        title: `${req.user.name} rescheduled the session`,
        body: `New time: ${nextStart.toLocaleString()}.`,
        data: { sessionId: String(session._id), skill: session.skill },
      });
      break;
    }

    default:
      throw new AppError(`Unknown session action "${body.action ?? body.status}".`, 400);
  }

  await session.save();

  if (action === 'ACCEPT') {
    const result = await ensureSessionMeeting(session._id);
    session = result.session ?? session;
    if (session) await notifySessionParticipants(session, me, { meetingReady: result.ready });
  } else if (action === 'CANCEL') {
    await cancelSessionMeeting(session);
    await notifySessionCancelled(session, me);
  } else if (action === 'RESCHEDULE' && session.status === S.ACCEPTED && session.calendarEventId) {
    try {
      await updateCalendarEventTime({
        eventId: session.calendarEventId,
        startsAt: session.startsAt,
        durationMinutes: session.durationMinutes,
      });
    } catch (error) {
      session.meetingStatus = 'FAILED';
      session.meetingUrl = '';
      await session.save();
      console.error(`[calendar] Meet update failed for session ${session._id}: ${error.message}`);
    }
  }

  return res.json({
    success: true,
    data: {
      ...toSessionJson(session),
      isRequester: iAmRequester,
      isPeer: iAmPeer,
    },
    message:
      action === 'ACCEPT'
        ? session.meetingStatus === 'READY'
          ? 'Session accepted and Google Meet is ready.'
          : 'Session accepted. Google Meet setup is pending and can be retried.'
        : action === 'FEEDBACK'
          ? 'Feedback saved.'
        : `Session ${action.toLowerCase()}d.`,
  });
});

const retrySessionMeeting = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError('Invalid session id.', 400);
  const session = await Session.findById(req.params.id).populate(POPULATE);
  if (!session) throw new AppError('Session not found.', 404);
  if (!isParticipant(session, req.user._id)) throw new AppError('You do not have access to this session.', 403);
  if (session.status !== S.ACCEPTED) throw new AppError('Only accepted sessions can have a Meet link.', 409);

  const wasReady = session.meetingStatus === 'READY' && Boolean(session.meetingUrl);
  const result = await ensureSessionMeeting(session._id);
  if (!wasReady && result.ready && result.session) {
    await notifySessionParticipants(result.session, req.user._id, { meetingReady: true, linkReadyOnly: true });
  }
  return res.json({
    success: true,
    data: result.session ? toSessionJson(result.session) : null,
    message: result.ready ? 'Google Meet is ready.' : 'Google Meet is still being prepared. Try again shortly.',
  });
});

/**
 * DELETE /api/sessions/:id
 * The requester may delete a still-pending request outright; participants may
 * remove terminal (rejected/completed/cancelled) sessions for cleanup.
 */
const deleteSession = asyncHandler(async (req, res) => {
  const me = req.user._id;

  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid session id.', 400);
  }

  const session = await Session.findById(req.params.id);
  if (!session) {
    throw new AppError('Session not found.', 404);
  }
  if (!isParticipant(session, me)) {
    throw new AppError('You do not have access to this session.', 403);
  }

  const canDeletePendingRequest = isRequester(session, me) && session.status === S.PENDING;
  const canCleanupTerminal = TERMINAL.includes(session.status);

  if (!canDeletePendingRequest && !canCleanupTerminal) {
    throw new AppError('This session cannot be deleted in its current state.', 409);
  }

  if (session.meetingStatus === 'CANCEL_FAILED' && session.calendarEventId) {
    try {
      await cancelCalendarEvent(session.calendarEventId);
    } catch (error) {
      throw new AppError('The Google Calendar event could not be cancelled. Try again before removing this session.', 502);
    }
  }

  await Session.findByIdAndDelete(session._id);

  return res.json({ success: true, data: { id: String(session._id), status: session.status } });
});

export { createSession, getSessions, getSessionById, updateSession, retrySessionMeeting, deleteSession };
