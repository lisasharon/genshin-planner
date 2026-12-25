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

function parseLevels(value: unknown) {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter((entry): entry is [string, number] => (
      typeof entry[1] === "number" && known.has(entry[0])
    )),
  );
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
  const rows = await sql<{ owned: unknown; levels: unknown }>(
    "select owned, levels from genshin_rosters where user_id = $1",
    [userId],
  );
  const row = rows[0];
  return session.apply(json({
    owned: parseOwned(row?.owned),
    levels: parseLevels(row?.levels),
    empty: !row,
  }));
}

export async function PUT(request: Request) {
  if (!sameOrigin(request)) return json({ error: "只能从原神小助手页面保存" }, 403);
  const { session, userId } = await currentUser(request);
  if (!session || !userId) return json({ error: "请先登录" }, 401);
  let body: { owned?: unknown; levels?: unknown };
  try {
    body = (await request.json()) as { owned?: unknown; levels?: unknown };
  } catch {
    return json({ error: "没有保存成功" }, 400);
  }
  const owned = parseOwned(body.owned);
  const levels = parseLevels(body.levels);
  await sql(
    `insert into genshin_rosters (user_id, owned, levels, updated_at)
     values ($1, $2::jsonb, $3::jsonb, now())
     on conflict (user_id) do update set owned = excluded.owned, levels = excluded.levels, updated_at = now()`,
    [userId, JSON.stringify(owned), JSON.stringify(levels)],
  );
  return session.apply(json({ ok: true }));
}
