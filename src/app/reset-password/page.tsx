import Link from "next/link";
import { AuthScreen } from "@/components/auth-screen";
import { ResetForm } from "@/components/reset-form";
import { currentAccount } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export default async function ResetPage() {
  const account = await currentAccount();
  if (!account) {
    return (
      <AuthScreen title="重置链接已经失效">
        <p className="auth-copy">请重新申请一封重置邮件。旧链接不能再设置密码。</p>
        <Link href="/forgot-password" className="auth-link-button">
          重新发送
        </Link>
      </AuthScreen>
    );
  }
  return <ResetForm />;
}
