import { NextResponse } from "next/server";
import { allow } from "@/lib/limit";
import { currentAccount, type Account } from "@/lib/viewer";

const headers = { "cache-control": "private, no-store" };

export function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers });
}

export function sameOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return false;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const host = (request.headers.get("host") ?? "").toLowerCase();
    if (host !== "" && originHost === host) return true;
    return originHost === new URL(request.url).host.toLowerCase();
  } catch {
    return false;
  }
}

export async function viewer(): Promise<Account | Response> {
  const account = await currentAccount();
  if (!account) return json({ error: "请先登录" }, 401);
  return account;
}

export async function guardWrite(request: Request): Promise<Account | Response> {
  const account = await viewer();
  if (account instanceof Response) return account;
  if (!sameOrigin(request)) return json({ error: "只能从本站页面保存" }, 403);
  if (!(await allow(account.id, `write:${account.id}`, 30, 60_000))) {
    return json({ error: "保存太频繁，等一分钟再试" }, 429);
  }
  return account;
}
