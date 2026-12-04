import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import matchRoutes from './routes/matchRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import sessionRoutes from './routes/sessionRoutes.js';
import verificationRoutes from './routes/verificationRoutes.js';
import gamificationRoutes from './routes/gamificationRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { initSocketIO } from './config/socket.js';
import { verifySmtpConnection } from './services/emailService.js';
import { verifyGoogleCalendarConfiguration } from './services/googleCalendarService.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

const parseCorsOrigins = (value) => {
  const entries = value?.split(',').map((origin) => origin.trim()).filter(Boolean);
  const origins = entries?.length ? entries : ['http://localhost:5173'];
  return [...new Set(origins.map((entry) => {
    let parsed;
    try {
      parsed = new URL(entry);
    } catch {
      throw new Error(`Invalid CORS_ORIGIN entry: ${entry}`);
    }
    if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) {
      throw new Error(`CORS_ORIGIN entries must be exact http(s) origins without paths: ${entry}`);
    }
    return parsed.origin;
  }))];
};

const corsOrigins = parseCorsOrigins(process.env.CORS_ORIGIN);
const isAllowedOrigin = (origin, callback) => {
  // Permit non-browser clients that do not send an Origin header.
  callback(null, !origin || corsOrigins.includes(origin));
};
const corsOptions = {
  origin: isAllowedOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'SkillSwap AI API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/verifications', verificationRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/users', userRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

initSocketIO(server, { corsOptions });

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the other server or set PORT to a different value.`);
    process.exit(1);
  }

  throw err;
});

connectDB()
  .then(() => {
    verifySmtpConnection()
      .then(() => console.log('[email] SMTP connection verified.'))
      .catch((err) => console.error(`[email] SMTP verification failed: ${err.message}`));
    verifyGoogleCalendarConfiguration()
      .then(() => console.log('[calendar] Google Calendar OAuth verified.'))
      .catch((err) => console.error(`[calendar] Google Calendar verification failed: ${err.message}`));
    server.listen(PORT, () => console.log(`API server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  });
