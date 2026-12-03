/**
 * Photos provisoires issues de Pexels (licence Pexels : utilisation libre, y compris
 * commerciale, sans attribution obligatoire). À remplacer par les photos d'Elisabeth
 * depuis l'espace de gestion.
 */
export function pexels(id: number | string, width = 900): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
}

/** Photos d'ambiance du site. */
export const SCENES = {
  heroMain: pexels(36171894, 1400), // bouquets colorés dans une pièce ensoleillée
  heroSide: pexels(36828044, 900), // bouquet bleu et eucalyptus
  heroSmall: pexels(18430840, 700), // bouquet de mariée rouge et orange
  atelier: pexels(5566818, 1200), // fleuriste à l'atelier
  reception: pexels(16120244, 1400), // tables de réception fleuries
  mariee: pexels(30238961, 1000), // bouquet de mariée rose et orange
  table: pexels(38102497, 1000), // centre de table
  voiture: pexels(37828110, 1000), // voiture des mariés
  seches: pexels(15243682, 1000), // fleurs séchées en boutique
  configurateur: pexels(37222812, 1100), // bouquet très coloré
};

/** Une photo par type de composition du configurateur (par slug). */
export const TYPE_PHOTOS: Record<string, string> = {
  "bouquet-rond": pexels(67567, 600),
  "bouquet-champetre": pexels(33791874, 600),
  "bouquet-mariee": pexels(18430840, 600),
  boutonniere: pexels(1727414, 600),
  "accessoire-cheveux": pexels(1591154, 600),
  "centre-de-table": pexels(38102497, 600),
  "composition-boite": pexels(30828535, 600),
  "couronne-murale": pexels(6232495, 600),
  "decoration-voiture": pexels(37828108, 600),
};
