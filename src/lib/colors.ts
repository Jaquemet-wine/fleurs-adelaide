export type Swatch = { name: string; hex: string };

export const SWATCHES: Swatch[] = [
  { name: "Bleu roi", hex: "#1F3BB3" },
  { name: "Bleu ciel", hex: "#5B8DEF" },
  { name: "Fuchsia", hex: "#E0218A" },
  { name: "Rose poudré", hex: "#FF8FC7" },
  { name: "Rouge", hex: "#C8102E" },
  { name: "Orange", hex: "#FF7A1A" },
  { name: "Jaune", hex: "#FFC21A" },
  { name: "Violet", hex: "#7B3FC4" },
  { name: "Blanc", hex: "#FFFFFF" },
  { name: "Vert", hex: "#2E9E5B" },
  { name: "Naturel", hex: "#E8C99A" },
];

export const PALETTES: { name: string; colors: string[] }[] = [
  { name: "Coucher de soleil", colors: ["Orange", "Jaune", "Fuchsia"] },
  { name: "Bleu roi", colors: ["Bleu roi", "Bleu ciel", "Blanc"] },
  { name: "Tutti frutti", colors: ["Fuchsia", "Orange", "Bleu roi", "Jaune"] },
  { name: "Pastel", colors: ["Rose poudré", "Blanc", "Bleu ciel"] },
  { name: "Sauvage", colors: ["Violet", "Jaune", "Vert"] },
  { name: "Champêtre", colors: ["Blanc", "Naturel", "Vert"] },
];

export const hexOf = (name: string) => SWATCHES.find((s) => s.name === name)?.hex;

/** Couleurs en anglais pour la description envoyée au générateur d'images. */
export const COLOR_EN: Record<string, string> = {
  "Bleu roi": "royal blue",
  "Bleu ciel": "sky blue",
  Fuchsia: "fuchsia pink",
  "Rose poudré": "powder pink",
  Rouge: "red",
  Orange: "bright orange",
  Jaune: "sunny yellow",
  Violet: "purple",
  Blanc: "white",
  Vert: "green",
  Naturel: "natural beige",
};
