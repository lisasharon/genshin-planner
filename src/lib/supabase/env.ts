// Server-only. These names are read at runtime so a build without them does
// not bake an empty value into the server. Never put them in NEXT_PUBLIC_.

function readEnv(name: string) {
  try {
    const read = new Function("name", "return process.env[name]") as (name: string) => unknown;
    const value = read(name);
    return typeof value === "string" ? value.trim() : "";
  } catch {
    return "";
  }
}

export function supabaseConfig(): { url: string; anonKey: string } | null {
  const url = readEnv("SUPABASE_URL");
  const anonKey = readEnv("SUPABASE_ANON_KEY");
  if (!url || !anonKey) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    const local = host === "localhost" || host === "127.0.0.1";
    if (parsed.protocol !== "https:" && !local) return null;
    if (parsed.username || parsed.password) return null;
  } catch {
    return null;
  }
  return { url, anonKey };
}
