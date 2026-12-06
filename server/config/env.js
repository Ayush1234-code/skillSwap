const isProduction = process.env.NODE_ENV === 'production';

const parseHttpUrl = (value, key, { originOnly = false } = {}) => {
  if (!value) return null;
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`${key} must be a valid absolute HTTP(S) URL.`);
  }
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error(`${key} must be a valid absolute HTTP(S) URL.`);
  }
  if (parsed.hostname.includes('*')) {
    throw new Error(`${key} entries must be exact origins; wildcard hosts are not allowed.`);
  }
  if (isProduction && ['localhost', '127.0.0.1', '::1'].includes(parsed.hostname)) {
    throw new Error(`${key} cannot use localhost in production.`);
  }
  if (originOnly && (parsed.pathname !== '/' || parsed.search || parsed.hash)) {
    throw new Error(`${key} must contain only an origin (no path, query, or fragment).`);
  }
  return originOnly ? parsed.origin : parsed.toString().replace(/\/$/, '');
};

const parseCorsOrigins = (value) => {
  const entries = value?.split(',').map((origin) => origin.trim()).filter(Boolean) ?? [];
  if (!entries.length && isProduction) {
    throw new Error(
      'CORS_ORIGIN is required in production. Set it to one or more comma-separated deployed frontend HTTPS origins (for example, your Vercel domain).'
    );
  }
  const origins = entries.length ? entries : (isProduction ? [] : ['http://localhost:5173']);
  return [...new Set(origins.map((entry) => {
    const origin = parseHttpUrl(entry, 'CORS_ORIGIN', { originOnly: true });
    if (isProduction && !origin.startsWith('https://')) {
      throw new Error('Every production CORS_ORIGIN entry must use HTTPS. Remove localhost and HTTP origins.');
    }
    return origin;
  }))];
};

export const config = Object.freeze({
  isProduction,
  port: Number(process.env.PORT) || 5000,
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
  frontendUrl: parseHttpUrl(process.env.FRONTEND_URL, 'FRONTEND_URL'),
  backendUrl: parseHttpUrl(process.env.BACKEND_URL, 'BACKEND_URL'),
  googleRedirectUri: parseHttpUrl(process.env.GOOGLE_REDIRECT_URI, 'GOOGLE_REDIRECT_URI'),
});

export const requireFrontendUrl = () => {
  if (config.frontendUrl) return config.frontendUrl;
  if (!config.isProduction) return 'http://localhost:5173';
  throw new Error('FRONTEND_URL must be configured before generating frontend links in production.');
};
