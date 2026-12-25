import { authClient, limited, readEmail } from "@/lib/auth-request";
import { json } from "@/lib/guard";
import { publicOrigin } from "@/lib/redirect";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { email?: unknown };
  try {
    body = (await request.json()) as { email?: unknown };
  } catch {
    return json({ error: "没有填邮箱" }, 400);
  }
  const email = readEmail(body.email);
  if (!email) return json({ error: "请填写邮箱。" }, 400);
  const busy = await limited("auth-forgot", email);
  if (busy) return busy;
  const origin = publicOrigin(request);
  const session = await authClient(request);
  if (session instanceof Response || !origin) {
    return session instanceof Response ? session : json({ error: "登录还没有配置好" }, 503);
  }
  const { error } = await session.supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`,
  });
  if (error) return session.apply(json({ error: "没有完成，请再试一次。" }, 400));
  return session.apply(json({ ok: true, pending: "reset" }));
}
