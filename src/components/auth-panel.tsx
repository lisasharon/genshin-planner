"use client";

import Link from "next/link";
import { useState } from "react";

function safeMessage(value: unknown) {
  return typeof value === "string" && value.trim() ? value : "没有完成，请再试一次。";
}

export function AuthPanel({
  mode,
  initialError = "",
}: {
  mode: "login" | "signup" | "forgot" | "reset";
  initialError?: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState(initialError);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    if ((mode === "signup" || mode === "reset") && password !== again) {
      setError("两次密码不一致。");
      return;
    }
    setPending(true);
    try {
      const path = mode === "login" ? "/api/auth/login" : mode === "signup" ? "/api/auth/signup" : mode === "forgot" ? "/api/auth/forgot" : "/api/auth/reset";
      const body = mode === "forgot" ? { email } : mode === "reset" ? { password } : { email, password, next: "/" };
      const response = await fetch(path, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string; next?: string; pending?: string };
      if (!response.ok) {
        setError(safeMessage(payload.error));
        return;
      }
      if (payload.pending === "verify") {
        setNotice("验证信已经发出。打开信里的链接，完成验证后再登录。");
        return;
      }
      if (payload.pending === "reset") {
        setNotice("如果这个邮箱注册过，重置信已经发出。打开信里的链接就可以设置新密码。");
        return;
      }
      window.location.assign(typeof payload.next === "string" && payload.next.startsWith("/") ? payload.next : "/");
    } catch {
      setError("没有完成，请再试一次。");
    } finally {
      setPending(false);
    }
  }

  async function google() {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ next: "/" }),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string; url?: string };
      if (!response.ok || typeof payload.url !== "string") {
        setError(safeMessage(payload.error));
        return;
      }
      const target = new URL(payload.url);
      if (target.protocol !== "https:") {
        setError("Google 登录没有开始");
        return;
      }
      window.location.assign(target.href);
    } catch {
      setError("没有完成，请再试一次。");
    } finally {
      setPending(false);
    }
  }

  const title = mode === "login" ? "登录" : mode === "signup" ? "注册" : mode === "forgot" ? "忘记密码" : "设置新密码";

  return (
    <main className="page auth-page">
      <section className="panel auth-card">
        <p className="eyebrow">原神小助手</p>
        <h1>{title}</h1>
        {notice ? <p className="lede">{notice}</p> : (
          <form onSubmit={(event) => void submit(event)}>
            {mode !== "reset" && (
              <label>
                邮箱
                <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
            )}
            {mode !== "forgot" && (
              <label>
                密码
                <input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
              </label>
            )}
            {(mode === "signup" || mode === "reset") && (
              <label>
                再输入一次密码
                <input type="password" autoComplete="new-password" required minLength={8} value={again} onChange={(event) => setAgain(event.target.value)} />
              </label>
            )}
            {error && <p className="auth-error">{error}</p>}
            <button type="submit" className="primary" disabled={pending}>
              {pending ? "正在提交…" : mode === "login" ? "登录" : mode === "signup" ? "注册" : mode === "forgot" ? "发送重置链接" : "保存新密码"}
            </button>
          </form>
        )}
        {(mode === "login" || mode === "signup") && (
          <button type="button" className="ghost auth-google" disabled={pending} onClick={() => void google()}>
            {pending ? "正在前往 Google…" : "使用 Google 登录"}
          </button>
        )}
        <p className="auth-links">
          {mode === "login" && <><Link href="/forgot-password">忘记密码</Link><span> · </span><Link href="/signup">注册</Link></>}
          {mode === "signup" && <Link href="/login">已有账号，去登录</Link>}
          {(mode === "forgot" || mode === "reset") && <Link href="/login">返回登录</Link>}
          <span> · </span>
          <Link href="/">回到小助手</Link>
        </p>
      </section>
    </main>
  );
}
