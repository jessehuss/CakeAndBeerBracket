import jwt from "jsonwebtoken";
import { config } from "./config.js";

const TUNNEL_HOST_SUFFIXES = [
  ".trycloudflare.com",
  ".loca.lt",
  ".ngrok-free.app",
  ".ngrok.io",
  ".ngrok.app",
];

function isTunnelHost(hostname) {
  return TUNNEL_HOST_SUFFIXES.some(
    (suffix) => hostname === suffix.slice(1) || hostname.endsWith(suffix)
  );
}

export function isDevTunnelOrigin(origin) {
  if (!origin || process.env.NODE_ENV === "production") return false;
  try {
    return isTunnelHost(new URL(origin).hostname);
  } catch {
    return false;
  }
}

export function isAllowedClientUrl(url) {
  if (!url) return false;
  if (url === config.clientUrl) return true;
  return isDevTunnelOrigin(url);
}

/** Resolve the app base URL from the incoming request (localhost or dev tunnel). */
export function resolveClientUrl(req) {
  const candidates = [];

  if (req.headers.origin) candidates.push(req.headers.origin);

  const forwardedHost = req.headers["x-forwarded-host"];
  if (forwardedHost) {
    const host = String(forwardedHost).split(",")[0].trim();
    const proto = req.headers["x-forwarded-proto"] || "https";
    candidates.push(`${proto}://${host}`);
  }

  if (req.headers.referer) {
    try {
      candidates.push(new URL(req.headers.referer).origin);
    } catch {
      /* ignore */
    }
  }

  for (const url of candidates) {
    if (isAllowedClientUrl(url)) return url;
  }

  return config.clientUrl;
}

export function googleRedirectUri(clientUrl) {
  return `${clientUrl}/api/auth/google/callback`;
}

export function buildGoogleOAuthState(clientUrl) {
  return jwt.sign({ clientUrl }, config.jwtSecret, { expiresIn: "10m" });
}

export function parseGoogleOAuthState(state) {
  try {
    const payload = jwt.verify(state, config.jwtSecret);
    if (!payload?.clientUrl || !isAllowedClientUrl(payload.clientUrl)) return null;
    return payload.clientUrl;
  } catch {
    return null;
  }
}
