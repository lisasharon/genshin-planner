import { createHash } from "node:crypto";
import { authError } from "@/lib/auth-error";
import { json, sameOrigin } from "@/lib/guard";
import { allow } from "@/lib/limit";
import { publicOrigin, safeNext } from "@/lib/redirect";
import { supabaseConfig } from "@/lib/supabase/env";
import { createRequestSupabase } from "@/lib/supabase/server";

export function mailboxKey(email: string) {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 24);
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
  if (!sameOrigin(request)) return json({ error: "只能从本站页面提交" }, 403);
  if (!supabaseConfig() || !publicOrigin(request)) return json({ error: "登录还没有配置好" }, 503);
  const session = await createRequestSupabase(request);
  if (!session) return json({ error: "登录还没有配置好" }, 503);
  return session;
}

export async function limited(bucket: string, email: string) {
  const gate = await allow("__gate__", bucket, 30, 60_000);
  const mailbox = await allow(`mail:${mailboxKey(email)}`, bucket, 8, 10 * 60_000);
  if (!gate || !mailbox) return json({ error: "尝试太频繁，等一会儿再试。" }, 429);
  return null;
}

export function failure(error: { message?: string; code?: string } | null) {
  return json({ error: authError(error) }, 400);
}

export function nextFrom(value: unknown) {
  return safeNext(value);
}
