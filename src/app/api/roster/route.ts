import { guardWrite, json, viewer } from "@/lib/guard";
import { parseRoster, readRoster, writeRoster } from "@/lib/roster";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const account = await viewer();
  if (account instanceof Response) return account;
  const roster = await readRoster(account.id);
  return json({ roster });
}

export async function PUT(request: Request) {
  const account = await guardWrite(request);
  if (account instanceof Response) return account;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "没有保存完整" }, 400);
  }
  const roster = parseRoster(body);
  await writeRoster(account.id, roster);
  return json({ ok: true, roster });
}
