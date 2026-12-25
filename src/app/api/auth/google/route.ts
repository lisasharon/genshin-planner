import { authError } from "@/lib/auth-error";
import { json, sameOrigin } from "@/lib/guard";
import { publicOrigin, safeNext } from "@/lib/redirect";
import { supabaseConfig } from "@/lib/supabase/env";
import { createRequestSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "只能从原神小助手页面登录" }, 403);
  const origin = publicOrigin(request);
  const config = supabaseConfig();
  const session = await createRequestSupabase(request);
  if (!config || !session) return json({ error: "登录还没有配置好" }, 503);
  if (!origin) return json({ error: "这个网站地址不能用来登录" }, 503);
  let next = "/";
  try {
    const body = (await request.json()) as { next?: unknown };
    next = safeNext(body.next);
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
  if (error || !data.url) return json({ error: authError(error) }, 400);
  let target: URL;
  try {
    target = new URL(data.url);
  } catch {
    return json({ error: "Google 登录没有开始" }, 400);
  }
  if (target.protocol !== "https:" || target.host !== new URL(config.url).host) {
    return json({ error: "Google 登录没有开始" }, 400);
  }
  return session.apply(json({ url: target.toString() }));
}
