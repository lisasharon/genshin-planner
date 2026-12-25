import { NextResponse } from "next/server";
import { publicOrigin, safeNext } from "@/lib/redirect";
import { createRequestSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = publicOrigin(request) ?? url.origin;
  const next = safeNext(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  const failed = NextResponse.redirect(new URL("/login?error=oauth", origin), {
    status: 303,
    headers: { "cache-control": "private, no-store" },
  });
  if (!code || code.length > 2048 || url.searchParams.get("error")) return failed;
  const session = await createRequestSupabase(request);
  if (!session) {
    return NextResponse.redirect(new URL("/login?error=config", origin), {
      status: 303,
      headers: { "cache-control": "private, no-store" },
    });
  }
  const { error } = await session.supabase.auth.exchangeCodeForSession(code);
  if (error) return session.apply(failed);
  return session.apply(
    NextResponse.redirect(new URL(next, origin), {
      status: 303,
      headers: { "cache-control": "private, no-store" },
    }),
  );
}
