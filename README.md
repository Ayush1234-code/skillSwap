# SkillSwap AI

> **Learn Together, Grow Together.**
>
> A peer-to-peer skill exchange platform where people teach what they know and learn what they want, matching complementary skills and coordinating sessions in one place.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/) [![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/) [![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/) [![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)](https://mongoosejs.com/) [![JavaScript](https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [How It Works](#how-it-works)
- [Architecture](#architecture)
- [Database Design](#database-design)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Real-Time Events](#real-time-events)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

## Overview

Finding a knowledgeable partner to learn from can be difficult, while many people already have useful skills they could share. SkillSwap AI supports reciprocal learning: a member lists skills they can teach and skills they want to learn, then discovers people whose interests and abilities complement theirs.

The project combines member profiles, skill-based recommendations, messaging, session coordination, and learning activity tools. AI-backed analysis can provide skill insights and learning roadmaps; matching itself ranks suitable candidates using the skills users have listed.

## Features

- **Authentication and authorization:** Sign up, log in, JWT-protected routes, password hashing with bcryptjs, and email-based password reset flow.
- **User profiles:** Bio, location, interests, experience level, career goal, availability, and skills to teach or learn.
- **Skill matching:** Candidate discovery and compatibility ranking based on complementary teach/learn skills, with profile and availability context.
- **AI skill analysis and recommendations:** OpenAI-powered skill analysis, match explanations, learning roadmaps, verification question generation, and assessment evaluation. These AI-backed endpoints require server-side OpenAI configuration.
- **Real-time chat:** Authenticated Socket.IO messaging, online presence, typing indicators, and read receipts; conversation history is also available through REST.
- **Notifications:** In-app notifications for supported events, with read and mark-all-read actions. Password reset uses configured SMTP email.
- **Session booking:** Create, view, update, reschedule, cancel, and complete peer learning sessions; session feedback is supported.
- **Skill verification:** AI-generated quiz/practical assessments with scores, level results, feedback, and verified badges.
- **Gamification:** Points, badges, activity history, goals, and a leaderboard.
- **Analytics dashboard:** Protected dashboard and analytics APIs aggregate learning activity and progress.
- **Google Meet integration:** When Google Calendar OAuth is configured, accepted sessions can create/update/cancel Calendar events and provision Meet links. This integration is optional and depends on a configured organizer account.

Some navigation destinations, including roadmap, goals, and settings, currently show a Coming Soon page; they are not presented as finished features.

## Technology Stack

| Area | Implementation |
| --- | --- |
| Frontend | React 18, Vite, React Router, Tailwind CSS |
| Backend | Node.js (18+), Express 4, ES modules |
| Database | MongoDB with Mongoose |
| Real time | Socket.IO server and client |
| Authentication | JWT (`jsonwebtoken`), `bcryptjs` |
| AI | OpenAI Node SDK; default model `gpt-4o-mini` (overridable by environment) |
| Email | Nodemailer with SMTP |
| Calendar / meetings | Google Calendar API (`googleapis`) and Google Meet conference data |
| Charts and UI | Recharts, Framer Motion, Lucide icons |
| Deployment | No Vercel or Render deployment configuration is included in this repository |

## How It Works

1. A member signs up and authenticates.
2. They complete onboarding with profile details, availability, and skills they can teach and want to learn.
3. SkillSwap retrieves candidate profiles whose teach/learn skills overlap in a complementary way, then ranks them for the member.
4. Members review matches and connect through direct messages.
5. They propose a learning session. The peer can respond to the session request and coordinate changes.
6. If Google Calendar is configured, the app creates a calendar event and requests a Google Meet link for the session.
7. Members conduct the skill exchange, submit session feedback, and record learning activity used in progress and gamification views.

AI is used for specific analysis and explanation workflows. The current match list is produced by the server-side matching utility based on profile skill data.

## Architecture

```mermaid
flowchart LR
    Browser[React + Vite client\nTailwind CSS] -->|HTTPS JSON /api| API[Express REST API]
    Browser <-->|Authenticated Socket.IO| Realtime[Socket.IO server]
    API --> Auth[JWT auth middleware]
    API --> Services[Application services\nmatching, analytics, email, calendar]
    API --> AI[OpenAI API\nanalysis, roadmaps, assessments]
    API --> DB[(MongoDB\nMongoose models)]
    Realtime --> DB
    Realtime --> Notify[Notification service]
    Services --> DB
    Services --> SMTP[SMTP provider]
    Services --> Calendar[Google Calendar API\noptional Meet creation]
```

The Vite frontend calls the Express API using `VITE_API_URL` and connects Socket.IO using `VITE_SOCKET_URL` (which defaults to `VITE_API_URL`). Local development falls back to `http://localhost:5000`; production requires an explicit API URL. Protected HTTP requests and Socket.IO handshakes use a Bearer JWT. Mongoose persists user, session, message, notification, verification, and activity records. AI, email, and calendar integrations are server-side services and do not expose credentials to the browser.

## Database Design

Models are defined in `server/models/`. ObjectId references connect records to users; user skills, session feedback/history, verification questions, badges, and availability are embedded subdocuments.

| Model | Purpose and key relationships |
| --- | --- |
| `User` | Account and profile. Stores hashed password, teach/learn skills, interests, career goal, and availability. Skills and availability are embedded. |
| `Session` | Learning appointment between `requester` and `peer` Users; stores skill, schedule, status, optional Calendar event/Meet URL, feedback, and action history. |
| `Message` | Direct message with `sender` and `receiver` User references, content, read state, and timestamps. |
| `Notification` | Notification addressed to a `recipient`, optionally linked to an `actor` User; includes type, content, link, data, and read state. |
| `SkillVerification` | Assessment for a User and skill; embeds questions/answers and stores claimed level, score, outcome, and feedback. |
| `Gamification` | One record per User for total points, unlocked badges, and latest activity time. |
| `ActivityLog` | User learning event with type, points, skill, role, duration, metadata, and an idempotency event key. |

```mermaid
erDiagram
    USER ||--o{ SESSION : requests
    USER ||--o{ SESSION : participates
    USER ||--o{ MESSAGE : sends
    USER ||--o{ MESSAGE : receives
    USER ||--o{ NOTIFICATION : receives
    USER o|--o{ NOTIFICATION : acts
    USER ||--o{ SKILL_VERIFICATION : completes
    USER ||--o| GAMIFICATION : earns
    USER ||--o{ ACTIVITY_LOG : records
    SESSION {
        ObjectId requester
        ObjectId peer
        string skill
        datetime startsAt
        string status
        string meetingUrl
    }
    MESSAGE {
        ObjectId sender
        ObjectId receiver
        string content
        boolean read
    }
    USER {
        string email
        string name
        array skillsToTeach
        array skillsToLearn
    }
```

## Installation and Setup

### Prerequisites

- Node.js 18 or newer and npm
- MongoDB running locally or a MongoDB connection URI
- An OpenAI API key to enable AI endpoints
- SMTP credentials for password-reset emails
- Google OAuth/Calendar credentials only if Google Calendar and Meet creation are needed

### Clone and install

```bash
git clone <repository-url>
cd "SkillSwap AI"

cd server
npm install
Copy-Item .env.example .env
# Edit .env with local values

cd ../client
npm install
```

On macOS/Linux, replace `Copy-Item .env.example .env` with `cp .env.example .env`.

The environment templates are `server/.env.example` and `client/.env.example`. The frontend API URL is configured with `VITE_API_URL` and its optional socket origin with `VITE_SOCKET_URL`.

### Run locally

Open two terminals from the repository root.

**Backend** (terminal 1):

```bash
cd server
npm run dev
```

The API listens on `http://localhost:5000` by default. Check `http://localhost:5000/api/health` for a health response.

**Frontend** (terminal 2):

```bash
cd client
npm run dev
```

Vite serves the app at `http://localhost:5173`. Set `VITE_API_URL` in `client/.env.local` if the API is hosted somewhere other than the default.

## Environment Variables

Copy `server/.env.example` to `server/.env`. Use private values in local/deployment environment settings; never commit credentials. The example values below are safe placeholders and are not working secrets.

| Variable | Required | Purpose / example |
| --- | --- | --- |
| `PORT` | No | API port; default `5000`. |
| `MONGO_URI` | Yes | MongoDB URI, e.g. `mongodb://127.0.0.1:27017/skillswap`. |
| `MONGO_DNS_SERVERS` | No | Comma-separated DNS servers for retrying a refused MongoDB SRV lookup; defaults to public resolver addresses in code. |
| `JWT_SECRET` | Yes | Long random signing secret, e.g. `replace-with-a-long-random-secret`. |
| `JWT_EXPIRES_IN` | No | JWT lifetime; default `7d`. |
| `CORS_ORIGIN` | Required in production | Comma-separated exact frontend origins, e.g. `https://your-project.vercel.app`; local development defaults to `http://localhost:5173`. |
| `FRONTEND_URL` | Required for production email links | Frontend base URL used to build password-reset links. Local development defaults to `http://localhost:5173`. |
| `BACKEND_URL` | Optional | Public backend origin for service logging and integrations that need the API's public URL. |
| `SMTP_HOST` | Optional, required for email | SMTP hostname, e.g. `smtp.example.com`. |
| `SMTP_PORT` | Optional | SMTP port; defaults to `587`. |
| `SMTP_SECURE` | Optional | Set `true` for implicit TLS; otherwise `false`. |
| `SMTP_USER` | Optional, required for email | SMTP account username placeholder. |
| `SMTP_PASS` | Optional, required for email | SMTP password/app password placeholder. |
| `EMAIL_FROM` | Optional, required for email | Sender address, e.g. `skillswap@example.com`. |
| `SMTP_CONNECTION_TIMEOUT_MS` | Optional | SMTP connection timeout; defaults to `15000`. |
| `SMTP_GREETING_TIMEOUT_MS` | Optional | SMTP greeting timeout; defaults to `15000`. |
| `SMTP_SOCKET_TIMEOUT_MS` | Optional | SMTP socket timeout; defaults to `30000`. |
| `OPENAI_API_KEY` | For AI features | OpenAI key; leave unset to disable AI endpoints (they return 503). |
| `OPENAI_MODEL` | No | Model name; default `gpt-4o-mini`. |
| `OPENAI_MAX_TOKENS` | No | Completion token cap; default `1500`. |
| `OPENAI_BASE_URL` | No | Optional OpenAI-compatible API base URL. |
| `OPENAI_TIMEOUT_MS` | No | Request timeout; default `60000`. |
| `AI_RATE_LIMIT_MAX` | No | Authenticated AI requests per window; default `20`. |
| `AI_RATE_LIMIT_WINDOW_MS` | No | AI rate-limit window; default `900000` ms. |
| `GOOGLE_CLIENT_ID` | For Calendar/Meet | Google OAuth client ID placeholder. |
| `GOOGLE_CLIENT_SECRET` | For Calendar/Meet | Google OAuth client secret placeholder. |
| `GOOGLE_REDIRECT_URI` | Required for Calendar/Meet | Exact OAuth redirect URI registered in Google Cloud Console. Local helper default is `http://localhost:53682/oauth2callback`; production must provide its configured URI. |
| `GOOGLE_REFRESH_TOKEN` | For Calendar/Meet | Organizer account refresh token placeholder. Keep private. |
| `GOOGLE_CALENDAR_ID` | No | Calendar ID; defaults to `primary`. |
| `VITE_API_URL` | Required in production | Backend API origin. Local development defaults to `http://localhost:5000`. Set in `client/.env.local` or Vercel. |
| `VITE_SOCKET_URL` | No | Socket.IO origin; defaults to `VITE_API_URL`. |

To authorize the Google Calendar organizer account, configure the Google variables and run from `server/`:

```bash
npm run google:authorize
```

## API Reference

All REST endpoints are prefixed with `/api`. Unless noted otherwise, endpoints below require `Authorization: Bearer <JWT>`. Request and response bodies use JSON; the API wraps successful payloads in its response `data` field.

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | No | API health check. |
| `POST` | `/api/auth/signup` | No | Create an account. |
| `POST` | `/api/auth/login` | No | Authenticate and issue a JWT. |
| `POST` | `/api/auth/forgot-password` | No | Request a password reset email (SMTP required). |
| `POST` | `/api/auth/reset-password/:token` | No | Set a new password using a reset token. |
| `GET` | `/api/auth/me` | Yes | Get the authenticated member. |
| `PUT` | `/api/auth/onboarding` | Yes | Save onboarding/profile preferences. |
| `GET` | `/api/matches?limit=10` | Yes | Get ranked complementary skill matches. Maximum limit is 50. |
| `POST` | `/api/ai/analyze-skills` | Yes | AI skill analysis. |
| `POST` | `/api/ai/generate-roadmap` | Yes | Generate a learning roadmap. |
| `POST` | `/api/ai/explain-match` | Yes | Explain a match. |
| `GET` | `/api/messages/conversations` | Yes | List conversations. |
| `GET` | `/api/messages/:userId` | Yes | Retrieve messages with a user. |
| `GET` | `/api/sessions` | Yes | List the member's sessions. |
| `POST` | `/api/sessions` | Yes | Request a session. |
| `GET` | `/api/sessions/:id` | Yes | Get session details. |
| `PATCH` | `/api/sessions/:id` | Yes | Update a session (supported actions depend on session state). |
| `POST` | `/api/sessions/:id/meeting` | Yes | Retry meeting link provisioning. |
| `DELETE` | `/api/sessions/:id` | Yes | Delete/cancel a session according to session rules. |
| `GET` | `/api/verifications/me/badges` | Yes | Get the member's verification badges. |
| `GET` | `/api/verifications/me` | Yes | List the member's assessments. |
| `GET` | `/api/verifications/user/:userId` | Yes | List a user's verifications. |
| `GET` | `/api/verifications/:id` | Yes | Get verification details. |
| `POST` | `/api/verifications/start` | Yes | Start a skill assessment. |
| `POST` | `/api/verifications/:id/submit` | Yes | Submit assessment responses. |
| `GET` | `/api/gamification/me` | Yes | Get points and badges for the member. |
| `GET` | `/api/gamification/leaderboard` | Yes | Get leaderboard data. |
| `POST` | `/api/gamification/complete-goal` | Yes | Record goal completion. |
| `GET` | `/api/analytics/summary` | Yes | Get analytics summary. |
| `GET` | `/api/dashboard` | Yes | Get dashboard data. |
| `GET` | `/api/dashboard/shell` | Yes | Get dashboard shell data. |
| `GET` | `/api/notifications` | Yes | List notifications. |
| `PUT` | `/api/notifications/read-all` | Yes | Mark all notifications read. |
| `PUT` | `/api/notifications/:id/read` | Yes | Mark one notification read. |
| `POST` | `/api/notifications/connect` | Yes | Send a connection notification/request. |
| `GET` | `/api/users/:id` | Yes | Get a public user profile. |

## Real-Time Events

Socket.IO connects to the same host as the API and requires the JWT in the handshake authentication payload. The server supports:

| Direction | Event | Purpose |
| --- | --- | --- |
| Client → server | `join_user` | Confirm authenticated identity and optionally mark a peer conversation read. |
| Client → server | `send_message` | Persist and deliver a direct message; optional acknowledgement reports result. |
| Client → server | `typing` / `stop_typing` | Relay typing state to the addressed peer. |
| Client → server | `mark_as_read` | Mark received messages from a peer as read. |
| Server → client | `online_users`, `user_online`, `user_offline` | Initial presence list and presence changes. |
| Server → client | `receive_message` | Deliver an incoming or outgoing persisted message. |
| Server → client | `typing`, `stop_typing` | Notify the peer of typing state. |
| Server → client | `messages_read` | Notify a sender that messages were read. |

## Deployment

The client includes `client/vercel.json` for React Router SPA rewrites. Deploy the client and API separately. URLs below are values you obtain after deployment; do not copy example URLs from older deployments.

1. On Render, create a Web Service with root directory `server`, build command `npm install`, and start command `npm start`. Set `NODE_ENV=production`, `MONGO_URI`, a strong `JWT_SECRET`, `CORS_ORIGIN` to the exact Vercel frontend origin(s), and `FRONTEND_URL` to the frontend origin. Set `BACKEND_URL` to the new Render origin if desired. Add optional OpenAI, SMTP, and Google values only when configured.
2. On Vercel, use project root `client`, install command `npm install`, build command `npm run build`, and output directory `dist`. Set `VITE_API_URL` to the new Render origin. Set `VITE_SOCKET_URL` only if Socket.IO uses a different origin; otherwise it follows `VITE_API_URL`. Redeploy after changing Vercel variables because Vite embeds them at build time.
3. Restart/redeploy Render after changing its variables. Include each Vercel Preview origin in `CORS_ORIGIN` if preview builds need API access. Wildcard origins are not supported.
4. Google Calendar uses a dedicated organizer refresh token and deterministic event IDs to avoid duplicate events. `GOOGLE_REDIRECT_URI` must exactly match a URI authorized in Google Cloud Console. If the callback URL changes, update the Google Console entry and the Render variable manually; changing Render variables does not update Google Console. The current authorization helper is intended for local token setup; the production Calendar API uses the stored refresh token. Calendar and Meet operations are best-effort and report failed/pending state without undoing bookings.

The backend requires a reachable MongoDB instance. SMTP and Google checks run asynchronously and do not delay HTTP startup. Password reset reports an unavailable response when SMTP is missing or rejects delivery. This repository does not currently send account email-verification links; its verification feature is skill assessment. Session notification email failures are logged and do not roll back session state.

## Screenshots

Add genuine screenshots of the running application in this section when available. The placeholders below are intentionally not images.

| Screen | Screenshot |
| --- | --- |
| Landing page | _Add `docs/screenshots/landing.png`_ |
| Matching and profiles | _Add `docs/screenshots/matches.png`_ |
| Messaging and sessions | _Add `docs/screenshots/sessions.png`_ |
| Dashboard and analytics | _Add `docs/screenshots/dashboard.png`_ |

## Future Enhancements

Possible next steps that build on the current implementation:

- Complete and connect the roadmap, goals, and settings pages currently marked Coming Soon.
- Add automated tests for API routes, authorization boundaries, matching, and session workflows.
- Add pagination and richer search/filter controls for matches and message history.
- Expand deployment automation and production monitoring.

## Contributing

Contributions are welcome. Fork the repository, create a focused branch, make a change, and open a pull request with a concise description. Keep credentials out of commits and document any new environment variables or API routes.

## License

The backend package declares the MIT License. Add or consult the repository's license file for the authoritative license terms; no root-level `LICENSE` file is currently included.

## Contact

For questions or collaboration, open a GitHub issue or contact the project maintainer through the repository profile.
