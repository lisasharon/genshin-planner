import { NextResponse } from "next/server";
import { json, sameOrigin } from "@/lib/guard";
import { publicOrigin } from "@/lib/redirect";
import { createRequestSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "只能从本站页面登出" }, 403);
  const session = await createRequestSupabase(request);
  if (session) await session.supabase.auth.signOut();
  const type = request.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) {
    const origin = publicOrigin(request) ?? new URL(request.url).origin;
    const redirect = NextResponse.redirect(new URL("/", origin), {
      status: 303,
      headers: { "cache-control": "private, no-store" },
    });
    return session ? session.apply(redirect) : redirect;
  }
  return session ? session.apply(json({ ok: true })) : json({ ok: true });
}
