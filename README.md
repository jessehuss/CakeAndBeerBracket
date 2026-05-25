# Cake & Beer World Cup Bracket Pool

A self-hosted bracket pool for the 2026 World Cup. No Base44 account or cloud backend required — data is stored locally in `server/data/db.json`.

## Prerequisites

- Node.js 18+

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API runs on port 3001 and stores brackets/settings in `server/data/db.json`.

## Production

```bash
npm run build
npm start
```

Serves the built app and API from [http://localhost:3001](http://localhost:3001).

## Pages

- **/** — Leaderboard of submitted brackets
- **/create-bracket** — Create or edit your bracket (saved in this browser via localStorage + shared JSON DB)
- **/admin** — Tournament settings, scoring, results, and bracket management

## Data backup

Copy `server/data/db.json` to back up all brackets and tournament settings.
