import { json } from "@/lib/guard";
import { supabaseConfig } from "@/lib/supabase/env";
import { currentAccount } from "@/lib/viewer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const configured = Boolean(supabaseConfig());
  const account = await currentAccount();
  if (!account) return json({ signedIn: false, configured });
  return json({ signedIn: true, configured, email: account.email });
}
