import "./loadEnv.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { config, isGoogleAuthEnabled } from "./config.js";
import { corsOrigin } from "./cors.js";
import authRoutes from "./routes/auth.js";
import bracketRoutes from "./routes/brackets.js";
import settingsRoutes from "./routes/settings.js";
import adminRoutes from "./routes/admin.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.set("trust proxy", 1);

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/brackets", bracketRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/admin", adminRoutes);

const distPath = path.join(__dirname, "..", "dist");
if (existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(config.port, () => {
  console.log(`API server running at http://localhost:${config.port}`);
  console.log(`Data file: server/data/db.json`);
  console.log(`CLIENT_URL: ${config.clientUrl}`);
  console.log(`Admin emails configured: ${config.adminEmails.length}`);
  console.log(`Google sign-in: ${isGoogleAuthEnabled() ? "enabled" : "disabled"}`);
  if (!config.adminEmails.length) {
    console.warn("Warning: ADMIN_EMAILS is not set — no users will have admin role.");
  }
  if (!process.env.JWT_SECRET) {
    console.warn("Warning: Using default JWT_SECRET — set JWT_SECRET in production.");
  }
});
