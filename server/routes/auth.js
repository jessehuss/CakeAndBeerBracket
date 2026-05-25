import { Router } from "express";
import { readDb, updateDb } from "../store.js";
import { config, isAdminEmail, isGoogleAuthEnabled } from "../config.js";
import {
  buildGoogleOAuthState,
  googleRedirectUri,
  parseGoogleOAuthState,
  resolveClientUrl,
} from "../clientUrl.js";
import {
  hashPassword,
  verifyPassword,
  signToken,
  setAuthCookie,
  clearAuthCookie,
  requireAuth,
  sanitizeUser,
} from "../auth.js";

const router = Router();

function resolveRole(email) {
  return isAdminEmail(email) ? "admin" : "user";
}

/** Keep DB role in sync when ADMIN_EMAILS changes or user was created before it was set */
async function syncUserRole(user) {
  if (!user) return user;
  const expectedRole = resolveRole(user.email);
  if (user.role === expectedRole) return user;

  let updated = user;
  await updateDb((db) => {
    const idx = db.users.findIndex((u) => u.id === user.id);
    if (idx !== -1) {
      db.users[idx] = { ...db.users[idx], role: expectedRole };
      updated = db.users[idx];
    }
    return db;
  });
  return updated;
}

async function findUserByEmail(email) {
  const db = await readDb();
  return db.users.find((u) => u.email === email.toLowerCase());
}

async function findUserById(id) {
  const db = await readDb();
  return db.users.find((u) => u.id === id);
}

router.post("/register", async (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password || !name) {
    return res.status(400).json({ error: "Name, email, and password are required" });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (await findUserByEmail(normalizedEmail)) {
    return res.status(409).json({ error: "An account with this email already exists" });
  }

  const user = {
    id: crypto.randomUUID(),
    email: normalizedEmail,
    name: name.trim(),
    password_hash: await hashPassword(password),
    google_id: null,
    role: resolveRole(normalizedEmail),
    created_date: new Date().toISOString(),
  };

  await updateDb((db) => {
    db.users.push(user);
    return db;
  });

  const token = signToken(user);
  setAuthCookie(res, token, req);
  res.status(201).json({ user: sanitizeUser(user), token });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = await findUserByEmail(email.trim().toLowerCase());
  if (!user?.password_hash) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const synced = await syncUserRole(user);
  const token = signToken(synced);
  setAuthCookie(res, token, req);
  res.json({ user: sanitizeUser(synced), token });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await findUserById(req.user.sub);
  if (!user) return res.status(401).json({ error: "User not found" });
  const synced = await syncUserRole(user);
  if (synced.role !== user.role) {
    const token = signToken(synced);
    setAuthCookie(res, token, req);
  }
  res.json({ user: sanitizeUser(synced) });
});

router.post("/logout", (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get("/google", (req, res) => {
  if (!isGoogleAuthEnabled()) {
    return res.status(503).json({ error: "Google sign-in is not configured" });
  }
  const clientUrl = resolveClientUrl(req);
  const redirectUri = googleRedirectUri(clientUrl);
  const params = new URLSearchParams({
    client_id: config.googleClientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "online",
    prompt: "select_account",
    state: buildGoogleOAuthState(clientUrl),
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

router.get("/google/callback", async (req, res) => {
  const fallbackUrl = resolveClientUrl(req);

  if (!isGoogleAuthEnabled()) {
    return res.redirect(`${fallbackUrl}/login?error=google_not_configured`);
  }

  const { code, error, state } = req.query;
  const clientUrl = parseGoogleOAuthState(state) || fallbackUrl;

  if (error || !code) {
    return res.redirect(`${clientUrl}/login?error=google_denied`);
  }

  try {
    const redirectUri = googleRedirectUri(clientUrl);
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: config.googleClientId,
        client_secret: config.googleClientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok) throw new Error(tokenData.error || "Token exchange failed");

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await profileRes.json();
    if (!profileRes.ok || !profile.email) {
      throw new Error("Failed to load Google profile");
    }

    const email = profile.email.toLowerCase();
    let user = await findUserByEmail(email);

    if (!user) {
      user = {
        id: crypto.randomUUID(),
        email,
        name: profile.name || profile.given_name || email.split("@")[0],
        password_hash: null,
        google_id: profile.id,
        role: resolveRole(email),
        created_date: new Date().toISOString(),
      };
      await updateDb((db) => {
        db.users.push(user);
        return db;
      });
    } else if (!user.google_id) {
      await updateDb((db) => {
        const idx = db.users.findIndex((u) => u.id === user.id);
        if (idx !== -1) {
          db.users[idx] = { ...db.users[idx], google_id: profile.id };
          user = db.users[idx];
        }
        return db;
      });
    }

    const synced = await syncUserRole(user);
    const token = signToken(synced);
    setAuthCookie(res, token, req);
    res.redirect(`${clientUrl}/my-brackets`);
  } catch (err) {
    console.error("Google auth error:", err);
    res.redirect(`${clientUrl}/login?error=google_failed`);
  }
});

router.get("/config", (_req, res) => {
  res.json({
    googleEnabled: isGoogleAuthEnabled(),
    adminEmailsConfigured: config.adminEmails.length,
  });
});

export default router;
