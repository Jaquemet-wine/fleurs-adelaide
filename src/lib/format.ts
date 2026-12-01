export function euros(cents: number): string {
  const v = cents / 100;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(v);
}

export function range(minCents: number, maxCents: number): string {
  if (minCents === maxCents) return euros(minCents);
  return `${euros(minCents)} – ${euros(maxCents)}`;
}

/** "2026-12-24" → "jeudi 24 décembre 2026" */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12));
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export function dateTime(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  }).format(new Date(iso));
}

export function slotLabel(slot: string): string {
  const [h, m] = slot.split(":").map(Number);
  const end = `${String(h + 1).padStart(2, "0")}h${m ? String(m).padStart(2, "0") : ""}`;
  return `${h}h${m ? String(m).padStart(2, "0") : ""} – ${end}`;
}
