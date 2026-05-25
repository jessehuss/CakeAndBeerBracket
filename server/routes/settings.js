import { Router } from "express";
import { readDb, updateDb } from "../store.js";
import { requireAuth, requireAdmin } from "../auth.js";

const router = Router();

function publicSettings(settings) {
  if (!settings) return null;
  return {
    id: settings.id,
    tournament_name: settings.tournament_name,
    submissions_open: settings.submissions_open,
    scoring_rules: settings.scoring_rules,
  };
}

router.get("/public", async (_req, res) => {
  const db = await readDb();
  res.json(publicSettings(db.settings[0]));
});

router.get("/", requireAuth, requireAdmin, async (_req, res) => {
  const db = await readDb();
  res.json(db.settings);
});

router.post("/", requireAuth, requireAdmin, async (req, res) => {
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

router.patch("/:id", requireAuth, requireAdmin, async (req, res) => {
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

export default router;
