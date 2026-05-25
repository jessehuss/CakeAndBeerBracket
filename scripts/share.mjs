/**
 * Expose localhost:5173 via a Cloudflare quick tunnel (no account required).
 * Prerequisite: npm run dev (Vite + API on 3001, or API already on 3001 with Vite on 5173).
 */
import { spawn } from "child_process";
import http from "http";

const PORT = Number(process.env.SHARE_PORT) || 5173;

function checkPort() {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${PORT}`, (res) => {
      res.resume();
      resolve(true);
    });
    req.on("error", () => resolve(false));
    req.setTimeout(3000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

const up = await checkPort();
if (!up) {
  console.error(`\nNothing is listening on http://localhost:${PORT}`);
  console.error("Start the app first:  npm run dev\n");
  process.exit(1);
}

console.log(`\nTunneling http://localhost:${PORT} …`);
console.log("(Ctrl+C stops the tunnel; your dev server keeps running)\n");

const bin = process.platform === "win32" ? "cloudflared.cmd" : "cloudflared";
const child = spawn(
  bin,
  ["tunnel", "--url", `http://127.0.0.1:${PORT}`, "--no-autoupdate"],
  { stdio: ["ignore", "pipe", "pipe"], shell: process.platform === "win32" }
);

let publicUrl = null;

function onLine(line) {
  process.stdout.write(line + "\n");
  const match = line.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
  if (match && !publicUrl) {
    publicUrl = match[0];
    console.log("\n────────────────────────────────────────");
    console.log("Share this link with your friend:");
    console.log(`  ${publicUrl}`);
    console.log("────────────────────────────────────────");
    const googleCallback = `${publicUrl}/api/auth/google/callback`;
    console.log("\nGoogle sign-in (add this Authorized redirect URI in Google Cloud Console):");
    console.log(`  ${googleCallback}`);
    console.log("\nNotes:");
    console.log("  • Email/password login works immediately.");
    console.log("  • Google OAuth uses the tunnel URL automatically once the redirect URI above is saved.");
    console.log("  • Restart the API server if you changed server code.\n");
  }
}

child.stdout.on("data", (buf) => buf.toString().split(/\r?\n/).filter(Boolean).forEach(onLine));
child.stderr.on("data", (buf) => buf.toString().split(/\r?\n/).filter(Boolean).forEach(onLine));

child.on("exit", (code) => process.exit(code ?? 0));

process.on("SIGINT", () => child.kill("SIGINT"));
