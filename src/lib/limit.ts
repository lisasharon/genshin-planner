import { sql } from "@/lib/db";

export async function allow(owner: string, bucket: string, limit: number, windowMs: number) {
  const safe = bucket.replace(/[^A-Za-z0-9_:-]/g, "").slice(0, 180);
  if (owner.length < 1 || owner.length > 200 || safe.length < 1) return false;
  const now = Date.now();
  const cutoff = now - windowMs;
  await sql("delete from rate_hits where owner = $1 and at_ms < $2", [owner, now - 60 * 60 * 1000]);
  const rows = await sql<{ n: string | number }>(
    "select count(*) as n from rate_hits where owner = $1 and bucket = $2 and at_ms >= $3",
    [owner, safe, cutoff],
  );
  if (Number(rows[0]?.n ?? 0) >= limit) return false;
  const id = `r_${now.toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  await sql("insert into rate_hits (id, owner, bucket, at_ms) values ($1, $2, $3, $4)", [id, owner, safe, now]);
  return true;
}
