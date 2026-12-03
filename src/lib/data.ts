import "server-only";
import catalogue from "@/data/catalogue.json";
import { pexels } from "./images";
import { db, isDbConfigured } from "./supabase/server";
import type { CatalogItem, CompositionType, GalleryItem, Product, Settings } from "./types";

// ---------------------------------------------------------------------------
// Mode démo : sans base configurée, le site public s'affiche avec le catalogue
// provisoire (lecture seule). Les commandes et demandes nécessitent Supabase.
// ---------------------------------------------------------------------------

const demoProducts: Product[] = catalogue.products.map((p) => ({
  id: `demo-${p.slug}`,
  slug: p.slug,
  name: p.name,
  category: p.category as Product["category"],
  description: p.description,
  sizes: p.sizes,
  palette: p.palette,
  image_url: (p as { image?: string }).image ?? ((p as { photo?: number }).photo ? pexels((p as { photo?: number }).photo!) : null),
  images: [],
  is_active: true,
  is_featured: p.featured,
  sort: p.sort,
}));

const demoCatalog: CatalogItem[] = catalogue.catalog_items.map((c, i) => ({
  id: `demo-item-${i}`,
  kind: c.kind as CatalogItem["kind"],
  name: c.name,
  nature: c.nature as CatalogItem["nature"],
  colors: c.colors,
  is_premium: c.premium,
  extra_cents: c.extra_cents,
  is_available: (c as { available?: boolean }).available !== false,
  image_url: (c as { photo?: number }).photo ? pexels((c as { photo?: number }).photo!, 400) : null,
  sort: i,
}));

const demoTypes: CompositionType[] = catalogue.composition_types.map((t, i) => ({
  id: `demo-type-${t.slug}`,
  slug: t.slug,
  name: t.name,
  description: t.description,
  nature: t.nature as CompositionType["nature"],
  sizes: t.sizes,
  is_active: true,
  sort: i,
}));

const demoSettings: Settings = catalogue.settings as Settings;

export const DEMO = () => !isDbConfigured();

export async function getProducts(opts: { includeInactive?: boolean } = {}): Promise<Product[]> {
  if (DEMO()) return demoProducts;
  let q = db().from("products").select("*").order("sort").order("name");
  if (!opts.includeInactive) q = q.eq("is_active", true);
  const { data, error } = await q;
  if (error) throw error;
  return data as Product[];
}

export async function getProduct(slug: string): Promise<Product | null> {
  if (DEMO()) return demoProducts.find((p) => p.slug === slug) ?? null;
  const { data, error } = await db().from("products").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
  if (error) throw error;
  return data as Product | null;
}

export async function getCatalog(opts: { includeUnavailable?: boolean } = {}): Promise<CatalogItem[]> {
  if (DEMO()) return opts.includeUnavailable ? demoCatalog : demoCatalog.filter((c) => c.is_available);
  let q = db().from("catalog_items").select("*").order("kind").order("sort").order("name");
  if (!opts.includeUnavailable) q = q.eq("is_available", true);
  const { data, error } = await q;
  if (error) throw error;
  return data as CatalogItem[];
}

export async function getCompositionTypes(opts: { includeInactive?: boolean } = {}): Promise<CompositionType[]> {
  if (DEMO()) return demoTypes;
  let q = db().from("composition_types").select("*").order("sort");
  if (!opts.includeInactive) q = q.eq("is_active", true);
  const { data, error } = await q;
  if (error) throw error;
  return data as CompositionType[];
}

export async function getSettings(): Promise<Settings> {
  if (DEMO()) return demoSettings;
  const { data, error } = await db().from("settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw error;
  if (!data) return demoSettings;
  return { ...demoSettings, ...(data as Partial<Settings>), closures: (data.closures ?? []) as string[] };
}

const demoGallery: GalleryItem[] = (catalogue.gallery as [string, string][]).map(([file, caption], i) => ({
  id: `demo-gallery-${i}`,
  image_url: `/photos/${file}.jpg`,
  caption,
  sort: i,
}));

export async function getGallery(): Promise<GalleryItem[]> {
  if (DEMO()) return demoGallery;
  const { data, error } = await db().from("gallery_items").select("*").order("sort").order("created_at", { ascending: false });
  if (error) throw error;
  return data as GalleryItem[];
}
