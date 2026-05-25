import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "data", "db.json");

const DEFAULT_DB = {
  brackets: [],
  settings: [
    {
      id: "default",
      tournament_name: "2026 Cake & Beer World Cup Bracket Pool",
      submissions_open: true,
      scoring_rules: {
        group_first: 3,
        group_second: 2,
        group_third: 1,
        group_perfect_bonus: 1,
        round_of_32: 2,
        round_of_16: 3,
        quarterfinal: 5,
        semifinal: 8,
        final: 10,
        champion: 15,
      },
      actual_group_results: {},
      actual_knockout_results: {},
      actual_champion: "",
      created_date: new Date().toISOString(),
    },
  ],
};

async function ensureDb() {
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await writeDb(DEFAULT_DB);
  }
}

export async function readDb() {
  await ensureDb();
  const raw = await fs.readFile(DB_PATH, "utf8");
  return JSON.parse(raw);
}

async function writeDb(data) {
  const tmp = `${DB_PATH}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, DB_PATH);
}

export async function updateDb(mutator) {
  const data = await readDb();
  const next = mutator(structuredClone(data));
  await writeDb(next);
  return next;
}
