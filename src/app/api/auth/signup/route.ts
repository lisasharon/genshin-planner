import { authClient, failure, limited, nextFrom, readEmail, readPassword } from "@/lib/auth-request";
import { json } from "@/lib/guard";
import { publicOrigin } from "@/lib/redirect";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown; next?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown; next?: unknown };
  } catch {
    return json({ error: "没有填完整" }, 400);
  }
  const email = readEmail(body.email);
  const password = readPassword(body.password);
  if (!email || !password) return json({ error: "请填写邮箱，密码至少 8 位。" }, 400);
  const busy = await limited("auth-signup", email);
  if (busy) return busy;
  const origin = publicOrigin(request);
  const session = await authClient(request);
  if (session instanceof Response || !origin) {
    return session instanceof Response ? session : json({ error: "登录还没有配置好" }, 503);
  }
  const next = nextFrom(body.next);
  const { data, error } = await session.supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error) return session.apply(failure(error));
  if (!data.session || !data.user) return session.apply(json({ ok: true, pending: "verify" }));
  return session.apply(json({ ok: true, next }));
}
