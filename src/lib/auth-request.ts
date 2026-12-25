import { authError } from "@/lib/auth-error";
import { json, sameOrigin } from "@/lib/guard";
import { publicOrigin, safeNext } from "@/lib/redirect";
import { supabaseConfig } from "@/lib/supabase/env";
import { createRequestSupabase } from "@/lib/supabase/server";

const hits = new Map<string, number[]>();

function allow(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export function readEmail(value: unknown) {
  if (typeof value !== "string") return "";
  const email = value.trim().toLowerCase();
  if (email.length < 3 || email.length > 320 || !email.includes("@") || /\s/.test(email)) return "";
  return email;
}

export function readPassword(value: unknown) {
  if (typeof value !== "string") return "";
  if (value.length < 8 || value.length > 200) return "";
  return value;
}

export async function authClient(request: Request) {
  if (!sameOrigin(request)) return json({ error: "只能从原神小助手页面提交" }, 403);
  if (!supabaseConfig()) return json({ error: "登录还没有配置好" }, 503);
  if (!publicOrigin(request)) return json({ error: "这个网站地址不能用来登录" }, 503);
  const session = await createRequestSupabase(request);
  if (!session) return json({ error: "登录还没有配置好" }, 503);
  return session;
}

export function limited(request: Request, bucket: string, email: string) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allow(`ip:${ip}:${bucket}`, 10, 60_000) || !allow(`mail:${email}:${bucket}`, 5, 10 * 60_000)) {
    return json({ error: "尝试太频繁，等一会儿再试。" }, 429);
  }
  return null;
}

export function failure(error: { message?: string; code?: string } | null) {
  return json({ error: authError(error) }, 400);
}

export function nextFrom(value: unknown) {
  return safeNext(value);
}
