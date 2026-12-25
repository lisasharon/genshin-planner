import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { supabaseConfig } from "@/lib/supabase/env";

type PendingCookie = { name: string; value: string; options: CookieOptions };

function readCookieHeader(header: string | null) {
  if (!header) return [] as { name: string; value: string }[];
  return header.split(";").flatMap((part) => {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq <= 0) return [];
    return [{ name: trimmed.slice(0, eq), value: decodeURIComponent(trimmed.slice(eq + 1)) }];
  });
}

export async function createRequestSupabase(request: Request) {
  const config = supabaseConfig();
  if (!config) return null;
  const pending: PendingCookie[] = [];
  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return readCookieHeader(request.headers.get("cookie"));
      },
      setAll(cookiesToSet) {
        pending.splice(0, pending.length, ...cookiesToSet);
      },
    },
  });
  return {
    supabase,
    apply<T extends Response>(response: T) {
      const next = response as T & { cookies?: { set: (name: string, value: string, options?: CookieOptions) => void } };
      for (const cookie of pending) {
        next.cookies?.set(cookie.name, cookie.value, cookie.options);
      }
      if (!next.cookies) {
        for (const cookie of pending) {
          const parts = [`${cookie.name}=${encodeURIComponent(cookie.value)}`, "Path=/", "HttpOnly", "SameSite=Lax"];
          if (cookie.options?.maxAge !== undefined) parts.push(`Max-Age=${cookie.options.maxAge}`);
          if (process.env.NODE_ENV === "production") parts.push("Secure");
          response.headers.append("set-cookie", parts.join("; "));
        }
      }
      return response;
    },
  };
}
