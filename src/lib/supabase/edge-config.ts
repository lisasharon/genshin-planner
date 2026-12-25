// Imported by middleware, which runs on the Edge runtime.
// No eval or new Function: those fail the production build.

function clean(value: string) {
  let text = value.replace(/^\uFEFF/, "").trim();
  if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))) {
    text = text.slice(1, -1).trim();
  }
  return text;
}

export function supabaseConfig(): { url: string; anonKey: string } | null {
  const url = clean(process.env.SUPABASE_URL ?? "");
  const anonKey = clean(process.env.SUPABASE_ANON_KEY ?? "");
  if (!url || !anonKey) return null;
  const normalized = /^https?:\/\//i.test(url) ? url : /^[a-z0-9.-]+\.[a-z]{2,}(?:[/?#].*)?$/i.test(url) ? `https://${url}` : url;
  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase();
    const local = host === "localhost" || host === "127.0.0.1";
    if (parsed.protocol !== "https:" && !local) return null;
    if (parsed.username || parsed.password) return null;
    if (!local && !parsed.hostname.includes(".")) return null;
  } catch {
    return null;
  }
  return { url: normalized, anonKey };
}
