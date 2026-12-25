"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthScreen, safeMessage } from "@/components/auth-screen";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(safeMessage(body.error));
        return;
      }
      setSent(true);
    } catch {
      setError("没有完成，请再试一次。");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthScreen title="忘记密码">
      {sent ? (
        <div>
          <p className="auth-copy">如果这个邮箱注册过，重置信已经发出。信里的链接只会打开本站的重置页。</p>
          <Link href="/login" className="auth-links">
            返回登录
          </Link>
        </div>
      ) : (
        <form onSubmit={(event) => void submit(event)}>
          <label htmlFor="email">
            邮箱
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          {error ? <p className="auth-error">{error}</p> : null}
          <button type="submit" disabled={pending} className="primary auth-submit">
            {pending ? "正在发送…" : "发送重置链接"}
          </button>
          <p className="auth-links">
            <Link href="/login">返回登录</Link>
          </p>
        </form>
      )}
    </AuthScreen>
  );
}
