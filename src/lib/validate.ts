export function str(fd: FormData, key: string, max = 500): string {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function isEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
}

export function clean(s: unknown, max = 500): string {
  return typeof s === "string" ? s.trim().slice(0, max) : "";
}

export function cleanList(a: unknown, maxItems = 20, maxLen = 80): string[] {
  return Array.isArray(a) ? a.filter((x): x is string => typeof x === "string").slice(0, maxItems).map((x) => x.trim().slice(0, maxLen)) : [];
}

export type FormState = { ok: boolean; message: string; errors?: Record<string, string> } | null;
