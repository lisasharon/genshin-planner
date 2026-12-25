import { NextResponse } from "next/server";
import { authError } from "@/lib/auth-error";
import { json, sameOrigin } from "@/lib/guard";
import { allow } from "@/lib/limit";
import { publicOrigin, safeNext } from "@/lib/redirect";
import { supabaseConfig } from "@/lib/supabase/env";
import { createRequestSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "只能从本站页面登录" }, 403);
  if (!(await allow("__gate__", "auth-google", 20, 60_000))) return json({ error: "尝试太频繁，等一会儿再试。" }, 429);
  const origin = publicOrigin(request);
  const config = supabaseConfig();
  const session = await createRequestSupabase(request);
  if (!origin || !config || !session) return json({ error: "登录还没有配置好" }, 503);
  let next = "/";
  const type = request.headers.get("content-type") ?? "";
  try {
    if (type.includes("application/json")) {
      const body = (await request.json()) as { next?: unknown };
      next = safeNext(body.next);
    } else {
      const form = await request.formData();
      next = safeNext(form.get("next"));
    }
  } catch {
    next = "/";
  }
  const { data, error } = await session.supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      skipBrowserRedirect: true,
    },
  });
  if (error || !data.url) {
    return json({ error: authError(error) }, 400);
  }
  let target: URL;
  try {
    target = new URL(data.url);
  } catch {
    return json({ error: "Google 登录没有开始" }, 400);
  }
  if (target.protocol !== "https:" || target.host !== new URL(config.url).host) {
    return json({ error: "Google 登录没有开始" }, 400);
  }
  const redirect = NextResponse.redirect(target, { status: 303, headers: { "cache-control": "private, no-store" } });
  return session.apply(redirect);
}
