# Cake & Beer World Cup Bracket Pool

Self-hosted bracket pool with user accounts, multiple brackets per player, and a protected admin panel.

## Prerequisites

- Node.js 18+
- Copy `.env.example` to `.env` and configure (see below)

## Configuration

Create a `.env` file in the project root:

```env
JWT_SECRET=your-long-random-secret
ADMIN_EMAILS=your@email.com
CLIENT_URL=http://localhost:5173

# Optional — enables Google sign-in
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

For Google OAuth, add this **Authorized redirect URI** in [Google Cloud Console](https://console.cloud.google.com/):

`http://localhost:5173/api/auth/google/callback`

(Use your production domain in production, e.g. `https://yourdomain.com/api/auth/google/callback`.)

## Run locally

```bash
npm install
npm run dev
```

After changing `.env`, restart the dev server (`Ctrl+C`, then `npm run dev` again). On startup you should see:

```
Admin emails configured: 1
Google sign-in: enabled
```

If Google shows `disabled`, check `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`.

- **App:** http://localhost:5173  
- **API:** http://localhost:3001 (proxied through Vite)  
- **Data:** `server/data/db.json`

## Share with a friend (temporary public link)

Cursor/VS Code port forwarding often fails on local Windows. Use a Cloudflare quick tunnel instead (free, no account):

1. Start the app: `npm run dev` (ensure Vite is on port 5173).
2. In a **second terminal**: `npm run share`
3. Copy the `https://….trycloudflare.com` URL and send it to your friend.

The tunnel forwards port 5173; Vite proxies `/api` to your local server. Email/password login works immediately. For Google sign-in, copy the **Authorized redirect URI** printed by `npm run share` (e.g. `https://….trycloudflare.com/api/auth/google/callback`) into [Google Cloud Console](https://console.cloud.google.com/) under your OAuth client → Authorized redirect URIs. The tunnel URL changes each run, so add the new URI whenever you start a fresh tunnel.

Stop the tunnel with `Ctrl+C` (your dev server keeps running).

## Production

```bash
npm run build
npm start
```

Serves the app and API on port 3001 (or `PORT` from `.env`).

## Features

| Area | Who | What |
|------|-----|------|
| Leaderboard | Everyone | View submitted brackets and scores |
| My Brackets | Signed-in users | Create, edit, and submit multiple brackets |
| Auth | Everyone | Email/password register & login; optional Google |
| Admin | `ADMIN_EMAILS` only | Scoring rules, results, recalc scores, lock brackets, mark paid, edit any bracket |

## Data backup

Copy `server/data/db.json` to back up users, brackets, and tournament settings.
