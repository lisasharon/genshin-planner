import { createSupabase } from "@/lib/supabase/server";

const userIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type Account = { id: string; email: string };

export async function currentAccount(): Promise<Account | null> {
  const supabase = await createSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  const user = data.user;
  if (error || !user || !userIdPattern.test(user.id)) return null;
  return { id: user.id, email: user.email ?? "" };
}
