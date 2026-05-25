import "./loadEnv.js";

export const config = {
  port: Number(process.env.PORT) || 3001,
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-in-production",
  jwtExpiresIn: "7d",
  cookieName: "auth_token",
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  adminEmails: (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
};

export function isGoogleAuthEnabled() {
  return Boolean(config.googleClientId && config.googleClientSecret);
}

export function isAdminEmail(email) {
  return config.adminEmails.includes(String(email || "").toLowerCase());
}
