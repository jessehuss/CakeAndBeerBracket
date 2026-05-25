import { Router } from "express";
import { readDb, updateDb } from "../store.js";
import { requireAuth, requireAdmin } from "../auth.js";
import { calculateScore } from "../../src/lib/worldCupData.js";

const router = Router();

router.use(requireAuth, requireAdmin);

router.post("/recalculate-scores", async (_req, res) => {
  const db = await readDb();
  const settings = db.settings[0] || {};
  let count = 0;

  await updateDb((data) => {
    data.brackets = data.brackets.map((bracket) => {
      const score = calculateScore(bracket, settings);
      count += 1;
      return { ...bracket, total_score: score, updated_date: new Date().toISOString() };
    });
    return data;
  });

  res.json({ ok: true, updated: count });
});

router.post("/lock-all-submitted", async (_req, res) => {
  let count = 0;
  await updateDb((data) => {
    data.brackets = data.brackets.map((bracket) => {
      if (bracket.status === "submitted") {
        count += 1;
        return { ...bracket, status: "locked", updated_date: new Date().toISOString() };
      }
      return bracket;
    });
    return data;
  });
  res.json({ ok: true, locked: count });
});

export default router;
