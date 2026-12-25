import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { safeNext } from "@/lib/redirect";
import { currentAccount } from "@/lib/viewer";

export const dynamic = "force-dynamic";

const knownErrors: Record<string, string> = {
  oauth: "Google 登录没有完成。",
  config: "登录还没有配置好。",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const account = await currentAccount();
  if (account) redirect(next);
  return <LoginForm next={next} initialError={knownErrors[params.error ?? ""] ?? ""} />;
}
