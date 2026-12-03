/**
 * Photos provisoires issues de Pexels (licence Pexels : utilisation libre, y compris
 * commerciale, sans attribution obligatoire). À remplacer par les photos d'Elisabeth
 * depuis l'espace de gestion.
 */
export function pexels(id: number | string, width = 900): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
}

/** Photos d'ambiance du site. */
/** Photos réelles d'Elisabeth (découpées depuis son Instagram), servies depuis /public/photos. */
export const ig = (name: string) => `/photos/${name}.jpg`;

export const SCENES = {
  heroMain: ig("grand-bouquet-hortensia"),
  heroSide: ig("bleu-blanc-colonne"),
  heroSmall: ig("mariee-pivoines"),
  atelier: ig("panier-lys-orange"),
  reception: ig("eglise-bancs"),
  mariee: ig("mariee-blanc-rose"),
  table: ig("centre-table-tulipes"),
  voiture: ig("coccinelle-bleue"),
  seches: ig("seche-bleu-orange"),
  configurateur: ig("bouquet-roses-orange"),
  boutique: ig("bouquet-champetre-jaune"),
};

/** Une photo par type de composition du configurateur (par slug). */
export const TYPE_PHOTOS: Record<string, string> = {
  "bouquet-rond": ig("bouquet-roses-alstroemeres"),
  "bouquet-champetre": ig("bouquet-champetre-jaune"),
  "bouquet-mariee": ig("mariee-pivoines"),
  boutonniere: ig("boutonniere"),
  "accessoire-cheveux": ig("fleurs-cheveux"),
  "centre-de-table": ig("centre-table-tulipes"),
  "composition-boite": ig("tulipes-blanches-caisse"),
  "couronne-murale": ig("couronne-sechee-bordeaux"),
  "decoration-voiture": ig("voiture-capot"),
};
