const trimUrl = (value) => value?.trim().replace(/\/+$/, '') || '';
const isProduction = import.meta.env.PROD;
const rejectProductionLocalUrl = (url, key) => {
  if (isProduction && url && /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/i.test(url)) {
    console.error(`[config] ${key} cannot point to localhost in production.`);
    return '';
  }
  return url;
};
const configuredApiUrl = rejectProductionLocalUrl(trimUrl(import.meta.env.VITE_API_URL), 'VITE_API_URL');

if (isProduction && !configuredApiUrl) {
  console.error('[config] VITE_API_URL is required in production. Set it to the deployed API origin.');
}

export const API_URL = configuredApiUrl || (isProduction ? '' : 'http://localhost:5000');
export const SOCKET_URL = rejectProductionLocalUrl(trimUrl(import.meta.env.VITE_SOCKET_URL), 'VITE_SOCKET_URL') || API_URL;

export const assertApiConfigured = () => {
  if (!API_URL) {
    throw new Error('API is not configured. Set VITE_API_URL to the deployed backend URL and rebuild the frontend.');
  }
};
