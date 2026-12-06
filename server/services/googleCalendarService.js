import { google } from 'googleapis';
import { config } from '../config/env.js';

const TIME_ZONE = 'Asia/Kolkata';
let calendarClient;

google.options({ timeout: 15_000 });

const safeCalendarError = (error) => {
  const status = error?.response?.status ?? error?.code;
  const code = typeof status === 'string' || typeof status === 'number' ? String(status) : 'unknown';
  return new Error(`Google Calendar request failed (${code}).`);
};

const getCalendarClient = () => {
  const required = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REFRESH_TOKEN', 'GOOGLE_REDIRECT_URI'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Missing Google Calendar configuration: ${missing.join(', ')}.`);

  if (!calendarClient) {
    const oauth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      config.googleRedirectUri
    );
    oauth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
    calendarClient = google.calendar({
      version: 'v3',
      auth: oauth,
    });
  }
  return calendarClient;
};

const getEventId = (sessionId) => String(sessionId).toLowerCase();

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const findMeetUrl = (event) =>
  event?.hangoutLink ||
  event?.conferenceData?.entryPoints?.find((point) => point.entryPointType === 'video')?.uri ||
  null;

const resolveMeetEvent = async (calendar, calendarId, eventId) => {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const response = await calendar.events.get({ calendarId, eventId });
    const event = response.data;
    const meetUrl = findMeetUrl(event);
    if (meetUrl) return { eventId, meetUrl };

    const conferenceStatus = event?.conferenceData?.createRequest?.status?.statusCode;
    if (conferenceStatus === 'failure') throw new Error('Google Meet conference creation failed.');
    if (attempt < 9) await pause(500);
  }
  throw new Error('Google Meet link is still being generated. Retry meeting setup shortly.');
};

export const createOrGetMeetEvent = async ({ sessionId, skill, startsAt, durationMinutes, attendees, description }) => {
  const calendar = getCalendarClient();
  const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';
  const eventId = getEventId(sessionId);
  const start = new Date(startsAt);
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  const requestBody = {
    id: eventId,
    summary: `SkillSwap AI · ${skill} session`,
    description,
    start: { dateTime: start.toISOString(), timeZone: TIME_ZONE },
    end: { dateTime: end.toISOString(), timeZone: TIME_ZONE },
    attendees: [...new Set(attendees.filter(Boolean).map((email) => email.toLowerCase()))].map((email) => ({ email })),
    conferenceData: {
      createRequest: {
        requestId: `skillswap-${eventId}`,
        conferenceSolutionKey: { type: 'hangoutsMeet' },
      },
    },
  };

  let eventAlreadyExists = false;
  try {
    await calendar.events.insert({
      calendarId,
      requestBody,
      conferenceDataVersion: 1,
      sendUpdates: 'all',
    });
  } catch (error) {
    const status = error?.response?.status;
    if (status !== 409) throw safeCalendarError(error);
    // Deterministic event IDs make retries/concurrent acceptance idempotent.
    eventAlreadyExists = true;
  }

  try {
    if (eventAlreadyExists) {
      const existing = await calendar.events.get({ calendarId, eventId });
      const conferenceStatus = existing.data?.conferenceData?.createRequest?.status?.statusCode;
      const patchBody = {
        summary: requestBody.summary,
        description: requestBody.description,
        start: requestBody.start,
        end: requestBody.end,
        attendees: requestBody.attendees,
      };
      if (!findMeetUrl(existing.data) && conferenceStatus !== 'pending') {
        patchBody.conferenceData = {
          createRequest: {
            requestId: `skillswap-${eventId}-${Date.now()}`,
            conferenceSolutionKey: { type: 'hangoutsMeet' },
          },
        };
      }
      await calendar.events.patch({
        calendarId,
        eventId,
        sendUpdates: 'all',
        conferenceDataVersion: 1,
        requestBody: patchBody,
      });
    }
    return await resolveMeetEvent(calendar, calendarId, eventId);
  } catch (error) {
    if (error.message.startsWith('Google Calendar request failed')) throw error;
    throw safeCalendarError(error);
  }
};

export const updateCalendarEventTime = async ({ eventId, startsAt, durationMinutes }) => {
  const calendar = getCalendarClient();
  const start = new Date(startsAt);
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  try {
    await calendar.events.patch({
      calendarId: process.env.GOOGLE_CALENDAR_ID || 'primary',
      eventId,
      sendUpdates: 'all',
      conferenceDataVersion: 1,
      requestBody: {
        start: { dateTime: start.toISOString(), timeZone: TIME_ZONE },
        end: { dateTime: end.toISOString(), timeZone: TIME_ZONE },
      },
    });
  } catch (error) {
    throw safeCalendarError(error);
  }
};

export const cancelCalendarEvent = async (eventId) => {
  if (!eventId) return;
  const calendar = getCalendarClient();
  try {
    await calendar.events.delete({
      calendarId: process.env.GOOGLE_CALENDAR_ID || 'primary',
      eventId,
      sendUpdates: 'all',
    });
  } catch (error) {
    if (error?.response?.status === 404) return;
    throw safeCalendarError(error);
  }
};

export const verifyGoogleCalendarConfiguration = async () => {
  const calendar = getCalendarClient();
  try {
    await calendar.events.list({ calendarId: process.env.GOOGLE_CALENDAR_ID || 'primary', maxResults: 1 });
    return true;
  } catch (error) {
    throw safeCalendarError(error);
  }
};

export { getEventId as getCalendarEventId };
