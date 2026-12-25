type SecretName = "SUPABASE_URL" | "SUPABASE_ANON_KEY";

function clean(value: string) {
  let text = value.replace(/^\uFEFF/, "").trim();
  if ((text.startsWith("'") && text.endsWith("'")) || (text.startsWith('"') && text.endsWith('"'))) {
    text = text.slice(1, -1).trim();
  }
  return text;
}

function readEnv(name: SecretName) {
  const dedicated = name === "SUPABASE_URL" ? process.env.GENSHIN_SUPABASE_URL : process.env.GENSHIN_SUPABASE_ANON_KEY;
  const fallback = name === "SUPABASE_URL" ? process.env.SUPABASE_URL : process.env.SUPABASE_ANON_KEY;
  const value = typeof dedicated === "string" && clean(dedicated) !== "" ? dedicated : fallback;
  return typeof value === "string" ? clean(value) : "";
}

export function supabaseConfig(): { url: string; anonKey: string } | null {
  const url = readEnv("SUPABASE_URL");
  const anonKey = readEnv("SUPABASE_ANON_KEY");
  if (!url || !anonKey) return null;
  const normalized = /^https?:\/\//i.test(url) ? url : /^[a-z0-9-]+\.supabase\.co$/i.test(url) ? `https://${url}` : url;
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
