import express from "express";
import cors from "cors";
import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { readDb, updateDb } from "./store.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3001;
const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

function applyFilter(items, where) {
  if (!where || Object.keys(where).length === 0) return items;
  return items.filter((item) =>
    Object.entries(where).every(([key, value]) => item[key] === value)
  );
}

function applySort(items, sort) {
  if (!sort) return items;
  const desc = sort.startsWith("-");
  const field = desc ? sort.slice(1) : sort;
  return [...items].sort((a, b) => {
    const av = a[field] ?? "";
    const bv = b[field] ?? "";
    if (av < bv) return desc ? 1 : -1;
    if (av > bv) return desc ? -1 : 1;
    return 0;
  });
}

function parseWhere(req) {
  if (!req.query.where) return {};
  try {
    return JSON.parse(req.query.where);
  } catch {
    return {};
  }
}

// ── Brackets ────────────────────────────────────────────────────────────────

app.get("/api/brackets", async (req, res) => {
  const db = await readDb();
  let items = applyFilter(db.brackets, parseWhere(req));
  items = applySort(items, req.query.sort);
  res.json(items);
});

app.get("/api/brackets/:id", async (req, res) => {
  const db = await readDb();
  const bracket = db.brackets.find((b) => b.id === req.params.id);
  if (!bracket) return res.status(404).json({ error: "Bracket not found" });
  res.json(bracket);
});

app.post("/api/brackets", async (req, res) => {
  const now = new Date().toISOString();
  const bracket = {
    id: crypto.randomUUID(),
    total_score: 0,
    status: "draft",
    paid: false,
    created_date: now,
    updated_date: now,
    ...req.body,
  };
  await updateDb((db) => {
    db.brackets.push(bracket);
    return db;
  });
  res.status(201).json(bracket);
});

app.patch("/api/brackets/:id", async (req, res) => {
  let updated = null;
  await updateDb((db) => {
    const idx = db.brackets.findIndex((b) => b.id === req.params.id);
    if (idx === -1) return db;
    updated = {
      ...db.brackets[idx],
      ...req.body,
      id: req.params.id,
      updated_date: new Date().toISOString(),
    };
    db.brackets[idx] = updated;
    return db;
  });
  if (!updated) return res.status(404).json({ error: "Bracket not found" });
  res.json(updated);
});

// ── Tournament settings ─────────────────────────────────────────────────────

app.get("/api/settings", async (_req, res) => {
  const db = await readDb();
  res.json(db.settings);
});

app.post("/api/settings", async (req, res) => {
  const settings = {
    id: crypto.randomUUID(),
    created_date: new Date().toISOString(),
    ...req.body,
  };
  await updateDb((db) => {
    db.settings.push(settings);
    return db;
  });
  res.status(201).json(settings);
});

app.patch("/api/settings/:id", async (req, res) => {
  let updated = null;
  await updateDb((db) => {
    const idx = db.settings.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return db;
    updated = { ...db.settings[idx], ...req.body, id: req.params.id };
    db.settings[idx] = updated;
    return db;
  });
  if (!updated) return res.status(404).json({ error: "Settings not found" });
  res.json(updated);
});

// ── Static frontend (production) ────────────────────────────────────────────

const distPath = path.join(__dirname, "..", "dist");
if (existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
  console.log(`Data file: server/data/db.json`);
});
