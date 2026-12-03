export type Category = "bouquets" | "sechees" | "mariage" | "deco";
export type Nature = "fraiche" | "sechee" | "les_deux";

export const CATEGORIES: { key: Category; label: string; color: string }[] = [
  { key: "bouquets", label: "Bouquets du moment", color: "#E8177D" },
  { key: "sechees", label: "Fleurs séchées", color: "#D9480F" },
  { key: "mariage", label: "Mariage", color: "#2135D4" },
  { key: "deco", label: "Déco & petits plaisirs", color: "#6A2FD6" },
];

export type ProductSize = { label: string; price_cents: number };

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  description: string;
  sizes: ProductSize[];
  palette: string[];
  image_url: string | null;
  images: string[];
  is_active: boolean;
  is_featured: boolean;
  sort: number;
};

export type CatalogItem = {
  id: string;
  kind: "fleur" | "feuillage" | "objet";
  name: string;
  nature: Nature;
  colors: string[];
  is_premium: boolean;
  extra_cents: number;
  is_available: boolean;
  image_url: string | null;
  sort: number;
};

export type CompositionSize = { key: string; label: string; min_cents: number; max_cents: number };

export type CompositionType = {
  id: string;
  slug: string;
  name: string;
  description: string;
  nature: Nature;
  sizes: CompositionSize[];
  is_active: boolean;
  sort: number;
};

export type Settings = {
  pickup_address: string;
  pickup_info: string;
  phone: string;
  contact_email: string;
  opening: Record<string, string[]>;
  closures: string[];
  lead_days_shop: number;
  lead_days_custom: number;
  premium_flower_cents: number;
  about_text: string;
  announcement: string;
  announcement_link: string;
};

export type OrderStatus = "en_attente_paiement" | "payee" | "a_payer_sur_place" | "prete" | "retiree" | "annulee";
export type RequestStatus =
  | "envoyee"
  | "en_etude"
  | "prix_confirme"
  | "a_payer_sur_place"
  | "payee"
  | "prete"
  | "retiree"
  | "annulee";
export type PaymentMethod = "carte" | "especes";

export type Order = {
  id: string;
  number: number;
  token: string;
  created_at: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  pickup_date: string;
  pickup_slot: string;
  card_message: string;
  note: string;
  total_cents: number;
  stripe_session_id: string | null;
  paid_at: string | null;
  order_items?: OrderItem[];
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  name: string;
  size_label: string;
  unit_cents: number;
  quantity: number;
};

export type CustomRequest = {
  id: string;
  number: number;
  token: string;
  created_at: string;
  status: RequestStatus;
  occasion: string;
  recipient: string;
  composition_type: string;
  composition_size: string;
  nature: string;
  colors: string[];
  flowers: string[];
  foliage: string[];
  objects: string[];
  wishes: string;
  min_cents: number;
  max_cents: number;
  final_cents: number | null;
  florist_note: string;
  card_wanted: boolean;
  card_message: string;
  visual_url: string | null;
  pickup_date: string;
  pickup_slot: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  payment_method: PaymentMethod | null;
  stripe_session_id: string | null;
  paid_at: string | null;
  confirmed_at: string | null;
};

export type Inquiry = {
  id: string;
  created_at: string;
  kind: "devis" | "contact";
  status: "nouveau" | "en_cours" | "traite" | "archive";
  name: string;
  email: string;
  phone: string;
  event_type: string;
  event_date: string | null;
  location: string;
  guests: number | null;
  services: string[];
  budget: string;
  message: string;
};

export type GalleryItem = { id: string; image_url: string; caption: string; sort: number };

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  en_attente_paiement: "En attente de paiement",
  payee: "Payée",
  a_payer_sur_place: "À payer au retrait",
  prete: "Prête à retirer",
  retiree: "Retirée",
  annulee: "Annulée",
};

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  envoyee: "Demande envoyée",
  en_etude: "En cours d'étude",
  prix_confirme: "Prix confirmé, en attente de votre validation",
  a_payer_sur_place: "Confirmée, à payer au retrait",
  payee: "Confirmée et payée",
  prete: "Prête à retirer",
  retiree: "Retirée",
  annulee: "Annulée",
};
