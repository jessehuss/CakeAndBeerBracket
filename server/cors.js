import { isAllowedClientUrl } from "./clientUrl.js";

/** CORS origin callback — allows CLIENT_URL and dev tunnel URLs (Cloudflare, ngrok, etc.) */
export function corsOrigin(origin, callback) {
  if (!origin) return callback(null, true);
  if (isAllowedClientUrl(origin)) return callback(null, origin);
  callback(new Error(`CORS blocked for origin: ${origin}`));
}
