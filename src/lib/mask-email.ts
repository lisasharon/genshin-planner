function maskMiddle(value: string) {
  const chars = Array.from(value);
  if (chars.length <= 1) return "*";
  if (chars.length === 2) return `${chars[0]}*`;
  if (chars.length <= 4) return `${chars[0]}${"*".repeat(chars.length - 2)}${chars[chars.length - 1]}`;
  const start = chars.length >= 8 ? 3 : 2;
  const end = chars.length >= 8 ? 2 : 1;
  return `${chars.slice(0, start).join("")}****${chars.slice(-end).join("")}`;
}

export function maskEmail(email: string) {
  const trimmed = email.trim();
  if (!trimmed || trimmed.includes("*")) return trimmed;
  const at = trimmed.lastIndexOf("@");
  if (at <= 0 || at === trimmed.length - 1) return maskMiddle(trimmed);
  return `${maskMiddle(trimmed.slice(0, at))}@${trimmed.slice(at + 1)}`;
}
