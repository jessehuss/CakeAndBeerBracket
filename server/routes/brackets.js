import { Router } from "express";
import { readDb, updateDb } from "../store.js";
import { requireAuth, requireAdmin, optionalAuth } from "../auth.js";
import { applyFilter, applySort, parseWhere, publicBracket } from "../utils.js";

const router = Router();

function canViewBracket(bracket, user) {
  if (!bracket) return false;
  if (bracket.status === "submitted" || bracket.status === "locked") return true;
  if (!user) return false;
  if (user.role === "admin") return true;
  return bracket.user_id === user.sub;
}

function canEditBracket(bracket, user) {
  if (!bracket || !user) return false;
  if (user.role === "admin") return true;
  if (bracket.user_id !== user.sub) return false;
  if (bracket.status === "locked") return false;
  return true;
}

// Leaderboard / public listing
router.get("/", optionalAuth, async (req, res) => {
  const db = await readDb();
  const where = parseWhere(req);
  const isAdmin = req.user?.role === "admin";

  if (!isAdmin && Object.keys(where).length === 0) {
    where.status = "submitted";
  }

  let items = applyFilter(db.brackets, where);
  items = applySort(items, req.query.sort);

  if (!isAdmin) {
    items = items.map(publicBracket);
  }
  res.json(items);
});

// Current user's brackets
router.get("/mine", requireAuth, async (req, res) => {
  const db = await readDb();
  let items = db.brackets.filter((b) => b.user_id === req.user.sub);
  items = applySort(items, req.query.sort || "-updated_date");
  res.json(items);
});

router.get("/:id", optionalAuth, async (req, res) => {
  const db = await readDb();
  const bracket = db.brackets.find((b) => b.id === req.params.id);
  if (!canViewBracket(bracket, req.user)) {
    return res.status(404).json({ error: "Bracket not found" });
  }
  if (req.user?.role === "admin" || bracket.user_id === req.user?.sub) {
    return res.json(bracket);
  }
  res.json(publicBracket(bracket));
});

router.post("/", requireAuth, async (req, res) => {
  const db = await readDb();
  const settings = db.settings[0];
  if (settings?.submissions_open === false && req.user.role !== "admin") {
    return res.status(403).json({ error: "Submissions are closed" });
  }

  const now = new Date().toISOString();
  const user = db.users.find((u) => u.id === req.user.sub);
  const { paid: _paid, total_score: _score, user_id: _uid, id: _id, ...body } = req.body || {};
  const bracket = {
    ...body,
    id: crypto.randomUUID(),
    user_id: req.user.sub,
    total_score: 0,
    status: body.status || "draft",
    paid: false,
    created_date: now,
    updated_date: now,
    participant_name: body.participant_name || user?.name || "",
    participant_email: user?.email || body.participant_email || "",
    bracket_title: body.bracket_title || "",
    group_winners: body.group_winners || {},
    third_place_advancing: body.third_place_advancing || [],
    knockout_picks: body.knockout_picks || {},
    champion: body.champion || "",
    third_place_winner: body.third_place_winner || "",
  };

  await updateDb((d) => {
    d.brackets.push(bracket);
    return d;
  });
  res.status(201).json(bracket);
});

router.patch("/:id", requireAuth, async (req, res) => {
  let updated = null;
  await updateDb((db) => {
    const idx = db.brackets.findIndex((b) => b.id === req.params.id);
    if (idx === -1) return db;
    const existing = db.brackets[idx];
    if (!canEditBracket(existing, req.user)) return db;

    const forbidden = ["id", "user_id", "created_date"];
    if (req.user.role !== "admin") {
      forbidden.push("paid", "total_score");
    }

    const patch = { ...req.body };
    forbidden.forEach((k) => delete patch[k]);

    if (req.user.role !== "admin" && existing.status === "locked") {
      return db;
    }

    updated = {
      ...existing,
      ...patch,
      id: existing.id,
      user_id: existing.user_id,
      updated_date: new Date().toISOString(),
    };
    db.brackets[idx] = updated;
    return db;
  });

  if (!updated) {
    return res.status(403).json({ error: "Cannot update this bracket" });
  }
  res.json(updated);
});

router.delete("/:id", requireAuth, async (req, res) => {
  let removed = false;
  await updateDb((db) => {
    const idx = db.brackets.findIndex((b) => b.id === req.params.id);
    if (idx === -1) return db;
    const existing = db.brackets[idx];
    if (req.user.role !== "admin" && existing.user_id !== req.user.sub) return db;
    db.brackets.splice(idx, 1);
    removed = true;
    return db;
  });
  if (!removed) return res.status(403).json({ error: "Cannot delete this bracket" });
  res.status(204).end();
});

export default router;
