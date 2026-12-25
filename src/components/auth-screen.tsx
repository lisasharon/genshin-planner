import type { ReactNode } from "react";
import Link from "next/link";

export function AuthScreen({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="auth-page">
      <Link href="/" className="eyebrow">
        原神小助手
      </Link>
      <h1>{title}</h1>
      <div className="auth-body">{children}</div>
    </main>
  );
}

export function safeMessage(value: unknown) {
  if (typeof value !== "string" || value.includes("@") || value.length > 80) return "没有完成，请再试一次。";
  return value;
}
