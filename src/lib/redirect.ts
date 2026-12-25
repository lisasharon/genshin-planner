export function safeNext(value: unknown, fallback = "/") {
  if (typeof value !== "string") return fallback;
  const raw = value.trim();
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\") || raw.includes("://")) return fallback;
  let url: URL;
  try {
    url = new URL(raw, "http://genshin.local");
  } catch {
    return fallback;
  }
  if (url.origin !== "http://genshin.local") return fallback;
  const path = `${url.pathname}${url.search}`;
  if (!path.startsWith("/") || path.startsWith("//")) return fallback;
  if (
    path.startsWith("/login") ||
    path.startsWith("/signup") ||
    path.startsWith("/forgot-password") ||
    path.startsWith("/auth") ||
    path.startsWith("/api")
  ) {
    return fallback;
  }
  return path;
}

function allowedSite(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    const host = url.hostname.toLowerCase();
    const local = host === "localhost" || host === "127.0.0.1";
    if (url.protocol === "https:" || (local && url.protocol === "http:")) return url.origin;
  } catch {
    return null;
  }
  return null;
}

export function publicOrigin(request: Request): string | null {
  if (request.headers.get("sec-fetch-site") === "same-origin") {
    const origin = request.headers.get("origin");
    const site = origin && origin !== "null" ? allowedSite(origin) : null;
    if (site) return site;
  }
  const url = new URL(request.url);
  const raw = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host)
    .split(",")[0]
    ?.trim()
    .toLowerCase() ?? "";
  if (!/^[a-z0-9.-]+(?::\d+)?$/.test(raw)) return null;
  const hostname = raw.split(":")[0] ?? "";
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    const proto = url.protocol === "https:" ? "https" : "http";
    return `${proto}://${raw}`;
  }
  if (hostname.endsWith(".apps.grok.bot")) return `https://${hostname}`;
  const fromUrl = allowedSite(url.origin);
  if (fromUrl) return fromUrl;
  return null;
}
