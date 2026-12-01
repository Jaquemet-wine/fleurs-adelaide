import { COLOR_EN } from "./colors";

const EN: Record<string, string> = {
  Rose: "roses",
  Pivoine: "peonies",
  Renoncule: "ranunculus",
  "Eustoma (lisianthus)": "lisianthus",
  Gypsophile: "baby's breath",
  Œillet: "carnations",
  Dahlia: "dahlias",
  "Strelitzia (oiseau de paradis)": "bird of paradise flowers",
  Delphinium: "delphiniums",
  Bleuet: "cornflowers",
  Amarante: "amaranthus",
  "Amarantine globuleuse (gomphréna)": "globe amaranth",
  "Craspédia (billy ball)": "craspedia billy balls",
  Statice: "statice",
  Chrysanthème: "chrysanthemums",
  Tulipe: "tulips",
  Anémone: "anemones",
  Hortensia: "hydrangeas",
  "Muflier (gueule-de-loup)": "snapdragons",
  Cosmos: "cosmos",
  Matricaire: "feverfew",
  "Immortelle (hélichryse)": "strawflowers",
  Lavande: "lavender",
  Protéa: "protea",
  Eucalyptus: "eucalyptus",
  Ruscus: "ruscus",
  Olivier: "olive branches",
  Pittosporum: "pittosporum",
  Fougère: "ferns",
  Asparagus: "asparagus fern",
  "Herbe de la pampa": "pampas grass",
  "Palmier séché": "dried palm spears",
  "Lagurus (queue de lièvre)": "bunny tail grass",
  Blé: "wheat",
  "Monnaie-du-pape (lunaire)": "lunaria honesty",
  "Ruban en satin": "a satin ribbon",
  "Ruban en mousseline": "a flowing chiffon ribbon",
  "Papier kraft": "wrapped in kraft paper",
  "Papier de soie coloré": "wrapped in colorful tissue paper",
  "Vase en verre": "in a clear glass vase",
  "Vase en céramique": "in a handmade ceramic vase",
  "Panier en osier": "in a wicker basket",
  "Boîte à chapeau": "arranged in a round hat box",
  "Bougie parfumée": "with a candle beside it",
  "Papillons décoratifs": "with small decorative paper butterflies",
};

const TYPES: Record<string, string> = {
  "bouquet-rond": "round hand-tied bouquet",
  "bouquet-champetre": "loose, airy, garden-style hand-tied bouquet",
  "bouquet-mariee": "bridal bouquet",
  boutonniere: "boutonniere for a suit lapel",
  "accessoire-cheveux": "floral crown / flower bracelet",
  "centre-de-table": "low table centerpiece",
  "composition-boite": "flower arrangement in a box",
  "couronne-murale": "decorative door wreath",
  "decoration-voiture": "wedding car flower decoration on the hood",
};

const en = (s: string) => EN[s] ?? s;

const SIZES: Record<string, string> = {
  Petit: "small",
  Petite: "small",
  Moyen: "medium-sized",
  Généreux: "large, generous",
  Grande: "large",
  Grand: "large",
  Délicat: "delicate",
  Classique: "classic",
  Cascade: "cascading",
  Long: "long",
  Simple: "simple",
  Complète: "lavish",
};

export type VisualInput = {
  typeSlug: string;
  sizeLabel: string;
  nature: string;
  colors: string[];
  flowers: string[];
  foliage: string[];
  objects: string[];
};

export function buildVisualPrompt(i: VisualInput): string {
  const type = TYPES[i.typeSlug] ?? "flower arrangement";
  const kind = i.nature === "sechee" ? "dried flowers" : i.nature === "mix" ? "a mix of fresh and dried flowers" : "fresh flowers";
  const parts = [
    `Professional product photograph of a ${SIZES[i.sizeLabel] ? `${SIZES[i.sizeLabel]} ` : ""}${type} made by an artisan event florist, with ${kind}.`,
    i.flowers.length ? `Flowers: ${i.flowers.map(en).join(", ")}.` : "",
    i.foliage.length ? `Foliage: ${i.foliage.map(en).join(", ")}.` : "",
    i.colors.length ? `Dominant color palette: ${i.colors.map((c) => COLOR_EN[c] ?? c).join(", ")}, vivid and joyful.` : "",
    i.objects.length ? `Details: ${i.objects.map(en).join(", ")}.` : "",
    "Soft natural daylight, plain pastel studio background, centered composition, realistic, high detail. No text, no people, no hands.",
  ];
  return parts.filter(Boolean).join(" ");
}
