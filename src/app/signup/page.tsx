import { redirect } from "next/navigation";
import { SignupForm } from "@/components/signup-form";
import { safeNext } from "@/lib/redirect";
import { currentAccount } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const account = await currentAccount();
  if (account) redirect(next);
  return <SignupForm next={next} />;
}
