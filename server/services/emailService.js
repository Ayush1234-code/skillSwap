import nodemailer from 'nodemailer';

let transporter;

const getSmtpSettings = () => ({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE.trim().toLowerCase() === 'true'
    : Number(process.env.SMTP_PORT || 587) === 465,
  user: process.env.SMTP_USER,
  pass: process.env.SMTP_PASS,
  from: process.env.EMAIL_FROM,
  connectionTimeout: Number(process.env.SMTP_CONNECTION_TIMEOUT_MS || 15_000),
  greetingTimeout: Number(process.env.SMTP_GREETING_TIMEOUT_MS || 15_000),
  socketTimeout: Number(process.env.SMTP_SOCKET_TIMEOUT_MS || 30_000),
});

const getTransporter = () => {
  const settings = getSmtpSettings();
  const missing = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'EMAIL_FROM'].filter((key) => !process.env[key]?.trim());
  if (missing.length) {
    const error = new Error(`Missing SMTP configuration: ${missing.join(', ')}.`);
    error.code = 'SMTP_CONFIG_MISSING';
    throw error;
  }

  if (!Number.isInteger(settings.port) || settings.port < 1 || settings.port > 65535) {
    const error = new Error('SMTP_PORT must be a valid port number (465 or 587 for Gmail).');
    error.code = 'SMTP_CONFIG_INVALID';
    throw error;
  }

  if (process.env.SMTP_SECURE && !['true', 'false'].includes(process.env.SMTP_SECURE.trim().toLowerCase())) {
    const error = new Error('SMTP_SECURE must be true or false. Use true with port 465 and false with port 587.');
    error.code = 'SMTP_CONFIG_INVALID';
    throw error;
  }

  if (![settings.connectionTimeout, settings.greetingTimeout, settings.socketTimeout].every((timeout) => Number.isFinite(timeout) && timeout > 0)) {
    const error = new Error('SMTP timeout settings must be positive numbers of milliseconds.');
    error.code = 'SMTP_CONFIG_INVALID';
    throw error;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: settings.host,
      port: settings.port,
      secure: settings.secure,
      auth: { user: settings.user, pass: settings.pass },
      connectionTimeout: settings.connectionTimeout,
      greetingTimeout: settings.greetingTimeout,
      socketTimeout: settings.socketTimeout,
    });
  }
  return { transporter, settings };
};

const safeSmtpError = (error, extraSecrets = []) => {
  let message = String(error?.message || 'SMTP operation failed.');
  const secrets = [process.env.SMTP_PASS, process.env.SMTP_USER, ...extraSecrets].filter(Boolean);
  for (const secret of secrets) message = message.split(secret).join('[redacted]');
  message = message
    .replace(/\b[a-f\d]{64}\b/gi, '[redacted token]')
    .replace(/\bBearer\s+\S+/gi, 'Bearer [redacted]');
  const code = error?.code ? ` [${String(error.code).replace(/[^a-z\d_-]/gi, '')}]` : '';
  const responseCode = Number.isInteger(error?.responseCode) ? ` (SMTP ${error.responseCode})` : '';
  let hint = '';
  if (error?.code === 'ETIMEDOUT' || error?.code === 'ESOCKET') {
    hint = ' Check the SMTP host/port/TLS settings and whether the hosting provider allows outbound SMTP connections.';
  } else if (error?.code === 'ECONNECTION' || error?.code === 'ECONNREFUSED' || error?.code === 'ENOTFOUND') {
    hint = ' Check the SMTP hostname, port, DNS resolution, and outbound network access.';
  } else if (error?.responseCode === 535 || error?.responseCode === 534) {
    hint = ' The SMTP server rejected authentication; verify the account and Gmail App Password.';
  }
  return `${message}${code}${responseCode}.${hint}`;
};

export const verifySmtpConnection = async () => {
  const { transporter: mailer } = getTransporter();
  try {
    await mailer.verify();
    return true;
  } catch (error) {
    throw new Error(safeSmtpError(error));
  }
};

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);

const requireAcceptedDelivery = (info) => {
  if (!info?.accepted?.length || info.rejected?.length) {
    throw new Error('SMTP provider did not accept the recipient.');
  }
  return info;
};

export const sendPasswordResetEmail = async ({ to, name, resetUrl, token }) => {
  const { transporter: mailer, settings } = getTransporter();
  const greeting = escapeHtml(name || 'there');
  const safeUrl = escapeHtml(resetUrl);
  const text = `Hi ${name || 'there'},\n\nWe received a request to reset your SkillSwap AI password. Use this link within 15 minutes:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`;
  const html = `<!doctype html><html><body style="margin:0;background:#f4f6ff;font-family:Arial,sans-serif;color:#172033"><div style="max-width:600px;margin:36px auto;padding:0 16px"><div style="overflow:hidden;border:1px solid #e4e8f2;border-radius:20px;background:#fff;box-shadow:0 16px 48px rgba(31,41,89,.10)"><div style="padding:28px 32px;background:linear-gradient(120deg,#4f46e5,#06b6d4);color:#fff"><div style="font-size:13px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">SkillSwap AI</div><h1 style="margin:16px 0 0;font-size:26px">Reset your password</h1></div><div style="padding:32px"><p style="margin:0 0 16px;font-size:16px">Hi ${greeting},</p><p style="margin:0 0 24px;color:#536078;line-height:1.7">We received a request to reset your SkillSwap AI password. Choose a new password using the button below. This link expires in <strong>15 minutes</strong>.</p><p style="margin:0 0 24px"><a href="${safeUrl}" style="display:inline-block;padding:14px 22px;border-radius:12px;background:#4f46e5;color:#fff;text-decoration:none;font-weight:700">Reset Password</a></p><p style="margin:0;color:#68738a;font-size:13px;line-height:1.6">If you did not request a password reset, you can safely ignore this email. Your password will not change.</p></div></div><p style="margin:18px 0 0;text-align:center;color:#8b95a8;font-size:12px">Learn Anything. Teach Everything.</p></div></body></html>`;

  try {
    const info = await mailer.sendMail({
      from: settings.from,
      to,
      subject: 'Reset your SkillSwap AI password',
      text,
      html,
    });
    return requireAcceptedDelivery(info);
  } catch (error) {
    throw new Error(safeSmtpError(error, [token, resetUrl]));
  }
};

const formatKolkataTime = (startsAt) =>
  new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
    timeZoneName: 'short',
  }).format(new Date(startsAt));

export const sendSessionMeetingEmail = async ({ to, name, partnerName, skill, startsAt, durationMinutes, meetUrl }) => {
  const { transporter: mailer, settings } = getTransporter();
  const safeName = escapeHtml(name || 'there');
  const safePartner = escapeHtml(partnerName || 'your learning partner');
  const safeSkill = escapeHtml(skill || 'your session');
  const safeMeetUrl = escapeHtml(meetUrl || '');
  const time = formatKolkataTime(startsAt);
  const joinText = meetUrl ? `Join the session: ${meetUrl}` : 'Your Google Meet link is being prepared. Check your Sessions page shortly.';
  const joinHtml = meetUrl
    ? `<p style="margin:24px 0"><a href="${safeMeetUrl}" style="display:inline-block;padding:14px 22px;border-radius:12px;background:#4f46e5;color:#fff;text-decoration:none;font-weight:700">Join Google Meet</a></p><p style="color:#68738a;font-size:13px">You can also open this link from your Sessions page.</p>`
    : '<p style="color:#68738a;font-size:13px">Your Google Meet link is being prepared. Check your Sessions page shortly.</p>';
  const text = `Hi ${name || 'there'},\n\nYour SkillSwap AI session with ${partnerName || 'your learning partner'} is confirmed.\nSkill: ${skill}\nTime: ${time}\nDuration: ${durationMinutes} minutes\n\n${joinText}\n`;
  const html = `<!doctype html><html><body style="margin:0;background:#f4f6ff;font-family:Arial,sans-serif;color:#172033"><div style="max-width:600px;margin:36px auto;padding:0 16px"><div style="overflow:hidden;border:1px solid #e4e8f2;border-radius:20px;background:#fff;box-shadow:0 16px 48px rgba(31,41,89,.10)"><div style="padding:28px 32px;background:linear-gradient(120deg,#4f46e5,#06b6d4);color:#fff"><div style="font-size:13px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">SkillSwap AI</div><h1 style="margin:16px 0 0;font-size:26px">Your session is confirmed</h1></div><div style="padding:32px"><p>Hi ${safeName},</p><p style="color:#536078;line-height:1.7">Your session with <strong>${safePartner}</strong> is on the calendar.</p><div style="border-radius:14px;background:#f4f6ff;padding:18px;line-height:1.8"><strong>${safeSkill}</strong><br/>${escapeHtml(time)}<br/>${durationMinutes} minutes</div>${joinHtml}</div></div></div></body></html>`;
  try {
    const info = await mailer.sendMail({
      from: settings.from,
      to,
      subject: `Your SkillSwap AI ${skill} session is confirmed`,
      text,
      html,
    });
    return requireAcceptedDelivery(info);
  } catch (error) {
    throw new Error(safeSmtpError(error, [meetUrl]));
  }
};

export const sendSessionCancellationEmail = async ({ to, name, skill, startsAt }) => {
  const { transporter: mailer, settings } = getTransporter();
  const safeName = escapeHtml(name || 'there');
  const safeSkill = escapeHtml(skill || 'your session');
  const time = formatKolkataTime(startsAt);
  try {
    const info = await mailer.sendMail({
      from: settings.from,
      to,
      subject: 'Your SkillSwap AI session was cancelled',
      text: `Hi ${name || 'there'},\n\nYour ${skill} session scheduled for ${time} was cancelled.`,
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;padding:28px;border:1px solid #e4e8f2;border-radius:18px;color:#172033"><p style="font-weight:700;color:#4f46e5">SkillSwap AI</p><h1 style="font-size:23px">Session cancelled</h1><p>Hi ${safeName}, your <strong>${safeSkill}</strong> session scheduled for ${escapeHtml(time)} was cancelled.</p></div>`,
    });
    return requireAcceptedDelivery(info);
  } catch (error) {
    throw new Error(safeSmtpError(error));
  }
};
