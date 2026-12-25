import { json } from "@/lib/guard";
import { maskEmail } from "@/lib/mask-email";
import { supabaseConfig } from "@/lib/supabase/env";
import { createRequestSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!supabaseConfig()) return json({ configured: false, user: null });
  const session = await createRequestSupabase(request);
  if (!session) return json({ configured: false, user: null });
  const { data } = await session.supabase.auth.getUser();
  const email = data.user?.email ? maskEmail(data.user.email) : null;
  return session.apply(json({ configured: true, user: data.user ? { id: data.user.id, email } : null }));
}
