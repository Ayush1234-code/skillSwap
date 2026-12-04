import OpenAI from 'openai';
import { AIError } from '../utils/errors.js';
import { extractAiJson } from './aiOutputValidator.js';

let client = null;

/**
 * Lazy client factory. The key is read from the environment on every call so
 * the server can be reconfigured without a restart. Never logged or returned.
 */
const getClient = () => {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new AIError('OPENAI_API_KEY is not configured on the server. AI endpoints are disabled.', 503);
  }

  if (!client) {
    client = new OpenAI({
      apiKey,
      baseURL: process.env.OPENAI_BASE_URL || undefined,
      timeout: Number(process.env.OPENAI_TIMEOUT_MS || 60000),
      maxRetries: 1,
    });
  }

  return client;
};

const DEFAULT_MODEL = 'gpt-4o-mini';

/**
 * Map every OpenAI SDK failure to a safe, human-readable AIError.
 * Error messages are deliberately generic — upstream details stay server-side.
 */
const mapOpenAIError = (err) => {
  if (typeof err?.status === 'number') {
    if (err.status === 429) return new AIError('OpenAI is rate limiting requests right now. Please try again shortly.', 429);
    if (err.status === 401 || err.status === 403) return new AIError('OpenAI rejected the API key. Check OPENAI_API_KEY on the server.', 502);
    if (err.status === 404) return new AIError('OpenAI model not found. Check OPENAI_MODEL on the server.', 502);
    if (err.status === 413) return new AIError('The AI request is too large.', 400);
    if (err.status >= 500) return new AIError('OpenAI is temporarily unavailable. Please try again.', 502);
    return new AIError('OpenAI rejected the request.', 502);
  }

  const name = err?.name ?? '';
  if (name === 'APIConnectionError' || name === 'APIConnectionTimeoutError') {
    return new AIError('Could not reach OpenAI. Check server network connectivity.', 502);
  }
  if (name === 'APIUserAbortError') {
    return new AIError('The OpenAI request was aborted.', 400);
  }

  return new AIError('The AI request failed unexpectedly.', 502);
};

/**
 * Run a chat completion and return the model's message content as a parsed object.
 */
export async function completeChatJson({ system, user, maxTokens = 1500, temperature = 0.4 }) {
  try {
    const completion = await getClient().chat.completions.create({
      model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      temperature,
      max_tokens: Number(process.env.OPENAI_MAX_TOKENS || maxTokens),
      response_format: { type: 'json_object' },
    });

    const content = completion?.choices?.[0]?.message?.content?.trim();

    if (!content) {
      throw new AIError('OpenAI returned an empty response.', 502);
    }

    const parsed = extractAiJson(content);
    return parsed;
  } catch (err) {
    if (err instanceof AIError) throw err;
    throw mapOpenAIError(err);
  }
}