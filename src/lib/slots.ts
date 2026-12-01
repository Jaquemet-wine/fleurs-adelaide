import type { Settings } from "./types";

/** Date du jour à Paris au format AAAA-MM-JJ. */
export function parisToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days, 12));
  return dt.toISOString().slice(0, 10);
}

export function weekday(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay();
}

export function slotsFor(settings: Pick<Settings, "opening" | "closures">, iso: string): string[] {
  if (settings.closures.includes(iso)) return [];
  return settings.opening[String(weekday(iso))] ?? [];
}

/** Prochaines dates ouvertes à partir d'un délai minimum (en jours). */
export function availableDates(
  settings: Pick<Settings, "opening" | "closures">,
  leadDays: number,
  count = 45,
  now: Date = new Date(),
): string[] {
  const start = addDays(parisToday(now), Math.max(0, leadDays));
  const out: string[] = [];
  for (let i = 0; i < 180 && out.length < count; i++) {
    const d = addDays(start, i);
    if (slotsFor(settings, d).length > 0) out.push(d);
  }
  return out;
}

export function isValidSlot(
  settings: Pick<Settings, "opening" | "closures">,
  leadDays: number,
  iso: string,
  slot: string,
  now: Date = new Date(),
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  if (iso < addDays(parisToday(now), leadDays)) return false;
  return slotsFor(settings, iso).includes(slot);
}
