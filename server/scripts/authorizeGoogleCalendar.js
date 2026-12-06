import 'dotenv/config';
import http from 'node:http';
import { randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { google } from 'googleapis';
import { config } from '../config/env.js';

const CALLBACK_PATH = '/oauth2callback';
const REDIRECT_URI = config.googleRedirectUri || (!config.isProduction ? 'http://localhost:53682/oauth2callback' : '');
if (!REDIRECT_URI) {
  console.error('Set GOOGLE_REDIRECT_URI to the exact URI registered in Google Cloud Console.');
  process.exit(1);
}
const PORT = Number(new URL(REDIRECT_URI).port || 53682);
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const ENV_PATH = new URL('../.env', import.meta.url);

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in server/.env first.');
  process.exit(1);
}
if (new URL(REDIRECT_URI).pathname !== CALLBACK_PATH) {
  console.error(`GOOGLE_REDIRECT_URI must end in ${CALLBACK_PATH}.`);
  process.exit(1);
}

const oauth = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);
const state = randomBytes(24).toString('hex');

const server = http.createServer(async (req, res) => {
  const callback = new URL(req.url, REDIRECT_URI);
  if (callback.pathname !== CALLBACK_PATH) {
    res.writeHead(404).end('Not found');
    return;
  }
  if (callback.searchParams.get('state') !== state) {
    res.writeHead(400).end('OAuth state check failed. You can close this window.');
    return;
  }
  if (callback.searchParams.has('error')) {
    res.writeHead(400).end('Google authorization was not completed. You can close this window.');
    console.error('Google authorization was not completed.');
    server.close();
    return;
  }

  try {
    const { tokens } = await oauth.getToken(callback.searchParams.get('code'));
    if (!tokens.refresh_token) {
      throw new Error('Google did not return a refresh token. Revoke this app in the organizer account and run the setup again.');
    }
    const envText = await readFile(ENV_PATH, 'utf8').catch(() => '');
    const nextEnv = /^GOOGLE_REFRESH_TOKEN=.*$/m.test(envText)
      ? envText.replace(/^GOOGLE_REFRESH_TOKEN=.*$/m, `GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`)
      : `${envText.trimEnd()}\nGOOGLE_REFRESH_TOKEN=${tokens.refresh_token}\n`;
    await writeFile(ENV_PATH, nextEnv, 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<main style="font:16px Arial,sans-serif;max-width:560px;margin:60px auto;line-height:1.6"><h1>Calendar connected</h1><p>The refresh token was saved in the server environment file. You can close this window and restart the backend.</p></main>');
    console.log('Google Calendar refresh token saved to server/.env. The token value was not printed.');
  } catch (error) {
    res.writeHead(500).end('Could not finish Google authorization. Check the backend terminal.');
    console.error(`Google OAuth setup failed: ${error.message}`);
  } finally {
    server.close();
  }
});

server.listen(PORT, () => {
  const url = oauth.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: ['https://www.googleapis.com/auth/calendar.events'],
    state,
  });
  console.log(`Sign into the dedicated organizer Google account here:\n${url}`);
  console.log(`Waiting for the OAuth callback on ${REDIRECT_URI}`);
});
