"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthScreen, safeMessage } from "@/components/auth-screen";

export function LoginForm({ next, initialError }: { next: string; initialError: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, next }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string; next?: string };
      if (!response.ok) {
        setError(safeMessage(body.error));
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
    <AuthScreen title="登录">
      <form onSubmit={(event) => void submit(event)}>
        <label htmlFor="email">
          邮箱
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label htmlFor="password">
          密码
          <input id="password" type="password" autoComplete="current-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        {error ? <p className="auth-error">{error}</p> : null}
        <button type="submit" disabled={pending} className="primary auth-submit">
          {pending ? "正在登录…" : "登录"}
        </button>
      </form>
      <form action="/api/auth/google" method="post" className="auth-google">
        <input type="hidden" name="next" value={next} />
        <button type="submit" className="ghost auth-submit">
          使用 Google 登录
        </button>
      </form>
      <p className="auth-links">
        <Link href="/forgot-password">忘记密码</Link>
        <span> · </span>
        <Link href={`/signup?next=${encodeURIComponent(next)}`}>注册</Link>
      </p>
    </AuthScreen>
  );
}
