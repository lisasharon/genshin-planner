import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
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

export async function createSupabase() {
  const config = supabaseConfig();
  if (!config) return null;
  const cookieStore = await cookies();
  return createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const cookie of cookiesToSet) cookieStore.set(cookie.name, cookie.value, cookie.options);
        } catch {
          // A Server Component cannot write cookies. Middleware refreshes them.
        }
      },
    },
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
    apply<T extends NextResponse>(response: T) {
      for (const cookie of pending) response.cookies.set(cookie.name, cookie.value, cookie.options);
      return response;
    },
  };
}
