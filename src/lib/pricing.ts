import type { CatalogItem, CompositionType } from "./types";

export type EstimateInput = {
  type: CompositionType | undefined;
  sizeKey: string | null;
  flowers: CatalogItem[];
  objects: CatalogItem[];
  premiumFlowerCents: number;
};

const roundTo5 = (cents: number, dir: "down" | "up") => {
  const step = 500;
  return dir === "down" ? Math.floor(cents / step) * step : Math.ceil(cents / step) * step;
};

/**
 * Fourchette indicative : base (type × taille) + supplément par fleur premium + prix des objets.
 * Arrondie aux 5 € pour rester lisible. Le prix final est toujours fixé par la fleuriste.
 */
export function estimateRange({ type, sizeKey, flowers, objects, premiumFlowerCents }: EstimateInput) {
  const size = type?.sizes.find((s) => s.key === sizeKey);
  if (!type || !size) return null;
  const premium = flowers.filter((f) => f.is_premium).length * premiumFlowerCents;
  const extras = objects.reduce((sum, o) => sum + (o.extra_cents || 0), 0);
  const min = roundTo5(size.min_cents + premium + extras, "down");
  const max = roundTo5(size.max_cents + premium + extras, "up");
  return { min, max, premium, extras };
}
