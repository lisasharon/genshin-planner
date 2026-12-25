"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthScreen, safeMessage } from "@/components/auth-screen";

export function SignupForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (password !== again) {
      setError("两次密码不一致。");
      return;
    }
    setPending(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, next }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string; next?: string; pending?: string };
      if (!response.ok) {
        setError(safeMessage(body.error));
        return;
      }
      if (body.pending === "verify") {
        setSent(true);
        return;
      }
      const target = typeof body.next === "string" && body.next.startsWith("/") && !body.next.startsWith("//") ? body.next : "/";
      window.location.assign(target);
    } catch {
      setError("没有完成，请再试一次。");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthScreen title="注册">
      {sent ? (
        <div>
          <p className="auth-copy">验证信已经发出。打开信里的链接，完成验证后再登录。</p>
          <Link href={`/login?next=${encodeURIComponent(next)}`} className="auth-link-button">
            去登录
          </Link>
        </div>
      ) : (
        <>
          <form onSubmit={(event) => void submit(event)}>
            <label htmlFor="email">
              邮箱
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label htmlFor="password">
              密码
              <input id="password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <label htmlFor="again">
              再输入一次密码
              <input id="again" type="password" autoComplete="new-password" required minLength={8} value={again} onChange={(event) => setAgain(event.target.value)} />
            </label>
            <p className="auth-copy">密码至少 8 位。如果认证服务开了邮箱验证，注册后要先打开验证信。</p>
            {error ? <p className="auth-error">{error}</p> : null}
            <button type="submit" disabled={pending} className="primary auth-submit">
              {pending ? "正在注册…" : "注册"}
            </button>
          </form>
          <form action="/api/auth/google" method="post" className="auth-google">
            <input type="hidden" name="next" value={next} />
            <button type="submit" className="ghost auth-submit">
              使用 Google 登录
            </button>
          </form>
          <p className="auth-links">
            <Link href={`/login?next=${encodeURIComponent(next)}`}>已有账号，去登录</Link>
          </p>
        </>
      )}
    </AuthScreen>
  );
}
