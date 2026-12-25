import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfig } from "@/lib/supabase/edge-config";

export async function middleware(request: NextRequest) {
  const config = supabaseConfig();
  if (!config) return NextResponse.next({ request });
  let response = NextResponse.next({ request });
  try {
    const supabase = createServerClient(config.url, config.anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const cookie of cookiesToSet) request.cookies.set(cookie.name, cookie.value);
          response = NextResponse.next({ request });
          for (const cookie of cookiesToSet) response.cookies.set(cookie.name, cookie.value, cookie.options);
        },
      },
    });
    await supabase.auth.getUser();
  } catch {
    return NextResponse.next({ request });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
