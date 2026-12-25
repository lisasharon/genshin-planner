export function alreadyRegistered(error: { message?: string; code?: string } | null | undefined) {
  const code = error?.code ?? "";
  const message = (error?.message ?? "").toLowerCase();
  return code === "user_already_exists" || message.includes("already registered") || message.includes("already been registered");
}

export function authError(error: { message?: string; code?: string } | null | undefined) {
  const code = error?.code ?? "";
  const message = (error?.message ?? "").toLowerCase();
  if (code === "email_not_confirmed" || message.includes("email not confirmed")) return "邮箱还没有验证。请先打开验证信。";
  if (code === "invalid_credentials" || message.includes("invalid login")) return "邮箱或密码不对。";
  if (alreadyRegistered(error)) return "这个邮箱已经注册过了。";
  if (message.includes("password") && (message.includes("at least") || message.includes("short") || message.includes("weak") || message.includes("6"))) {
    return "密码至少要 8 位。";
  }
  if (code === "over_request_rate_limit" || message.includes("rate limit")) return "尝试太频繁，等一会儿再试。";
  if (message.includes("provider") && (message.includes("not enabled") || message.includes("disabled"))) return "Google 登录还没有在认证服务里打开。";
  if (message.includes("signups not allowed") || (message.includes("signup") && message.includes("disabled"))) return "邮箱注册还没有在认证服务里打开。";
  return "没有完成，请再试一次。";
}
