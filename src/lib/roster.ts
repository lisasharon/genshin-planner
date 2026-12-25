import { CHARACTER_BY_ID } from "@/data/characters";
import { sql } from "@/lib/db";

const LEVELS = new Set([0, 40, 50, 60, 70, 80, 90]);

export type SavedRoster = {
  owned: string[];
  levels: Record<string, number>;
};

export function parseRoster(value: unknown): SavedRoster {
  const body = value && typeof value === "object" ? (value as { owned?: unknown; levels?: unknown }) : {};
  const owned = Array.isArray(body.owned)
    ? [...new Set(body.owned.filter((id): id is string => typeof id === "string" && Boolean(CHARACTER_BY_ID[id])))]
    : [];
  const levels: Record<string, number> = {};
  if (body.levels && typeof body.levels === "object") {
    for (const [id, level] of Object.entries(body.levels as Record<string, unknown>)) {
      if (!CHARACTER_BY_ID[id] || typeof level !== "number" || !LEVELS.has(level)) continue;
      levels[id] = level;
    }
  }
  return { owned, levels };
}

export async function readRoster(owner: string): Promise<SavedRoster | null> {
  const rows = await sql<{ owned: unknown; levels: unknown }>(
    "select owned, levels from rosters where owner = $1",
    [owner],
  );
  if (!rows[0]) return null;
  return parseRoster(rows[0]);
}

export async function writeRoster(owner: string, roster: SavedRoster) {
  await sql(
    `insert into rosters (owner, owned, levels, updated_at)
     values ($1, $2::jsonb, $3::jsonb, now())
     on conflict (owner) do update
     set owned = excluded.owned, levels = excluded.levels, updated_at = now()`,
    [owner, JSON.stringify(roster.owned), JSON.stringify(roster.levels)],
  );
}
