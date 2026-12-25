"use client";

import { useState } from "react";
import { AuthScreen, safeMessage } from "@/components/auth-screen";

export function ResetForm() {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (password !== again) {
      setError("两次密码不一致。");
      return;
    }
    setPending(true);
    try {
      const response = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(safeMessage(body.error));
        return;
      }
      window.location.assign("/");
    } catch {
      setError("没有完成，请再试一次。");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthScreen title="设置新密码">
      <form onSubmit={(event) => void submit(event)}>
        <label htmlFor="password">
          新密码
          <input id="password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <label htmlFor="again">
          再输入一次
          <input id="again" type="password" autoComplete="new-password" required minLength={8} value={again} onChange={(event) => setAgain(event.target.value)} />
        </label>
        {error ? <p className="auth-error">{error}</p> : null}
        <button type="submit" disabled={pending} className="primary auth-submit">
          {pending ? "正在保存…" : "保存新密码"}
        </button>
      </form>
    </AuthScreen>
  );
}
