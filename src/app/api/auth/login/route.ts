import { authClient, failure, limited, nextFrom, readEmail, readPassword } from "@/lib/auth-request";
import { json } from "@/lib/guard";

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
  const busy = limited(request, "auth-login", email);
  if (busy) return busy;
  const session = await authClient(request);
  if (session instanceof Response) return session;
  const { data, error } = await session.supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return session.apply(failure(error));
  return session.apply(json({ ok: true, next: nextFrom(body.next) }));
}
