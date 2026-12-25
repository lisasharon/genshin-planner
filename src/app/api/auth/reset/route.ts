import { authClient, failure, readPassword } from "@/lib/auth-request";
import { json } from "@/lib/guard";
import { allow } from "@/lib/limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return json({ error: "没有填密码" }, 400);
  }
  const password = readPassword(body.password);
  if (!password) return json({ error: "密码至少 8 位。" }, 400);
  if (!(await allow("__gate__", "auth-reset", 20, 60_000))) return json({ error: "尝试太频繁，等一会儿再试。" }, 429);
  const session = await authClient(request);
  if (session instanceof Response) return session;
  const { data, error: sessionError } = await session.supabase.auth.getUser();
  if (sessionError || !data.user) return session.apply(json({ error: "重置链接已经失效。请重新申请一封。" }, 401));
  const { error } = await session.supabase.auth.updateUser({ password });
  if (error) return session.apply(failure(error));
  return session.apply(json({ ok: true, next: "/" }));
}
