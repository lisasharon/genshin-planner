import { CHARACTERS } from "@/data/characters";
import { sql } from "@/lib/db";
import { json, sameOrigin } from "@/lib/guard";
import { createRequestSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const known = new Set(CHARACTERS.map((character) => character.id));

function parseOwned(value: unknown) {
  return Array.isArray(value) ? value.filter((id) => typeof id === "string" && known.has(id)) : [];
}

function parseNumberMap(value: unknown, valid: (entry: number) => boolean) {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter((entry): entry is [string, number] => (
      typeof entry[1] === "number" && valid(entry[1]) && known.has(entry[0])
    )),
  );
}

function parseLevels(value: unknown) {
  return parseNumberMap(value, (entry) => Number.isFinite(entry));
}

function parseConstellations(value: unknown) {
  return parseNumberMap(value, (entry) => Number.isInteger(entry) && entry >= 0 && entry <= 6);
}

async function currentUser(request: Request) {
  const session = await createRequestSupabase(request);
  if (!session) return { session: null, userId: null };
  const { data } = await session.supabase.auth.getUser();
  return { session, userId: data.user?.id ?? null };
}

export async function GET(request: Request) {
  const { session, userId } = await currentUser(request);
  if (!session || !userId) return json({ error: "请先登录" }, 401);
  const rows = await sql<{ owned: unknown; levels: unknown; constellations: unknown }>(
    "select owned, levels, constellations from genshin_rosters where user_id = $1",
    [userId],
  );
  const row = rows[0];
  return session.apply(json({
    owned: parseOwned(row?.owned),
    levels: parseLevels(row?.levels),
    constellations: parseConstellations(row?.constellations),
    empty: !row,
  }));
}

export async function PUT(request: Request) {
  if (!sameOrigin(request)) return json({ error: "只能从原神小助手页面保存" }, 403);
  const { session, userId } = await currentUser(request);
  if (!session || !userId) return json({ error: "请先登录" }, 401);
  let body: { owned?: unknown; levels?: unknown; constellations?: unknown };
  try {
    body = (await request.json()) as { owned?: unknown; levels?: unknown; constellations?: unknown };
  } catch {
    return json({ error: "没有保存成功" }, 400);
  }
  const owned = parseOwned(body.owned);
  const levels = parseLevels(body.levels);
  const constellations = parseConstellations(body.constellations);
  await sql(
    `insert into genshin_rosters (user_id, owned, levels, constellations, updated_at)
     values ($1, $2::jsonb, $3::jsonb, $4::jsonb, now())
     on conflict (user_id) do update set owned = excluded.owned, levels = excluded.levels, constellations = excluded.constellations, updated_at = now()`,
    [userId, JSON.stringify(owned), JSON.stringify(levels), JSON.stringify(constellations)],
  );
  return session.apply(json({ ok: true }));
}
