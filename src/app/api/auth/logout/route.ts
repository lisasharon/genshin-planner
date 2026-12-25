import { json, sameOrigin } from "@/lib/guard";
import { createRequestSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "只能从原神小助手页面登出" }, 403);
  const session = await createRequestSupabase(request);
  if (session) await session.supabase.auth.signOut();
  return session ? session.apply(json({ ok: true })) : json({ ok: true });
}
