import { AuthPanel } from "@/components/auth-panel";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const initialError = params.error === "oauth" ? "Google 登录没有完成。" : params.error === "config" ? "登录还没有配置好" : "";
  return <AuthPanel mode="login" initialError={initialError} />;
}
