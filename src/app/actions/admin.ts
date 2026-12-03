"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authClient, isAllowedAdmin, isAuthConfigured, requireAdmin } from "@/lib/supabase/auth";
import { db, uploadPublic } from "@/lib/supabase/server";
import { baseUrl, newToken } from "@/lib/site";
import { button, esc, sendEmail } from "@/lib/email";
import { euros, longDate, slotLabel } from "@/lib/format";
import { str, type FormState } from "@/lib/validate";
import { CATEGORIES } from "@/lib/types";

/* ------------------------------ Connexion ------------------------------ */

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!isAuthConfigured()) return { ok: false, message: "La connexion n'est pas encore configurée (Supabase)." };
  const email = str(fd, "email", 200).toLowerCase();
  const password = str(fd, "password", 200);
  if (!isAllowedAdmin(email)) return { ok: false, message: "E-mail ou mot de passe incorrect." };
  const supabase = await authClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: "E-mail ou mot de passe incorrect." };
  redirect("/admin");
}

export async function logout() {
  const supabase = await authClient();
  await supabase.auth.signOut();
  redirect("/admin/connexion");
}

/* ------------------------------ Outils ------------------------------ */

function euroToCents(v: string): number | null {
  const n = Number(v.replace(",", ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
}

async function uploadImage(file: FormDataEntryValue | null, folder: string): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (!file.type.startsWith("image/")) throw new Error("Le fichier doit être une image.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Image trop lourde (5 Mo maximum).");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "jpg";
  return uploadPublic(`${folder}/${newToken()}.${ext}`, await file.arrayBuffer(), file.type);
}

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

/** "Petit | 35\nMoyen | 49" → [{label, price_cents}] */
function parseSizes(text: string) {
  return text
    .split("\n")
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter((p) => p[0] && p[1])
    .map(([label, price]) => ({ label: label.slice(0, 40), price_cents: euroToCents(price) }))
    .filter((s): s is { label: string; price_cents: number } => s.price_cents !== null && s.price_cents > 0);
}

/** "Petit | 30 | 40" → [{key,label,min_cents,max_cents}] */
function parseRanges(text: string) {
  return text
    .split("\n")
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter((p) => p[0] && p[1] && p[2])
    .map(([label, min, max], i) => {
      const a = euroToCents(min);
      const b = euroToCents(max);
      return a !== null && b !== null && b >= a ? { key: `T${i + 1}`, label: label.slice(0, 40), min_cents: a, max_cents: b } : null;
    })
    .filter(Boolean);
}

/* ------------------------------ Commandes ------------------------------ */

const ORDER_STATUSES = ["en_attente_paiement", "payee", "a_payer_sur_place", "prete", "retiree", "annulee"];

export async function setOrderStatus(id: string, fd: FormData) {
  await requireAdmin();
  const status = str(fd, "status", 30);
  if (!ORDER_STATUSES.includes(status)) return;
  const patch: Record<string, unknown> = { status };
  if (status === "payee") patch.paid_at = new Date().toISOString();
  const { data } = await db().from("orders").update(patch).eq("id", id).select("*").maybeSingle();
  if (data && status === "prete" && fd.get("notify") === "on") {
    await sendEmail(
      data.customer_email,
      `Votre commande n°${data.number} est prête`,
      `<p>Bonjour ${esc(data.customer_name)},</p><p>Vos fleurs vous attendent à l'atelier, le ${esc(longDate(data.pickup_date))} (${esc(slotLabel(data.pickup_slot))}).${data.payment_method === "especes" && !data.paid_at ? ` À régler sur place : ${euros(data.total_cents)}.` : ""}</p>`,
    );
  }
  revalidatePath("/admin", "layout");
}

/* ------------------------- Demandes personnalisées ------------------------- */

const REQUEST_STATUSES = ["envoyee", "en_etude", "prix_confirme", "a_payer_sur_place", "payee", "prete", "retiree", "annulee"];

export async function confirmRequestPrice(id: string, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const cents = euroToCents(str(fd, "final_price", 12));
  if (!cents) return { ok: false, message: "Indiquez un prix valide." };
  const note = str(fd, "florist_note", 1500);
  const { data, error } = await db()
    .from("custom_requests")
    .update({ final_cents: cents, florist_note: note, status: "prix_confirme", confirmed_at: new Date().toISOString() })
    .eq("id", id)
    .in("status", ["envoyee", "en_etude", "prix_confirme"])
    .select("*")
    .maybeSingle();
  if (error || !data) return { ok: false, message: "Impossible de confirmer ce prix (la demande a peut-être déjà été validée)." };

  const sent = await sendEmail(
    data.customer_email,
    `Votre composition n°${data.number} : prix confirmé`,
    `<p>Bonjour ${esc(data.customer_name)},</p><p>J'ai étudié votre demande : votre ${esc(data.composition_type.toLowerCase())} est à <strong>${euros(cents)}</strong>.</p>${note ? `<p style="white-space:pre-line">${esc(note)}</p>` : ""}<p>Il ne vous reste qu'à valider, en payant en ligne ou en choisissant le paiement en espèces au retrait (${esc(longDate(data.pickup_date))}, ${esc(slotLabel(data.pickup_slot))}).</p>${button(`${baseUrl()}/demande/${data.token}`, "Valider ma composition")}<p>À très vite,<br>Elisabeth</p>`,
  );
  revalidatePath("/admin", "layout");
  return {
    ok: true,
    message: sent ? "Prix confirmé, la cliente a reçu un e-mail avec le lien de validation." : "Prix confirmé. L'e-mail n'est pas configuré : envoyez-lui le lien de suivi vous-même.",
  };
}

export async function setRequestStatus(id: string, fd: FormData) {
  await requireAdmin();
  const status = str(fd, "status", 30);
  if (!REQUEST_STATUSES.includes(status)) return;
  const patch: Record<string, unknown> = { status };
  if (status === "payee") patch.paid_at = new Date().toISOString();
  const { data } = await db().from("custom_requests").update(patch).eq("id", id).select("*").maybeSingle();
  if (data && status === "prete" && fd.get("notify") === "on") {
    await sendEmail(
      data.customer_email,
      `Votre composition n°${data.number} est prête`,
      `<p>Bonjour ${esc(data.customer_name)},</p><p>Votre composition vous attend à l'atelier, le ${esc(longDate(data.pickup_date))} (${esc(slotLabel(data.pickup_slot))}).</p>`,
    );
  }
  revalidatePath("/admin", "layout");
}

/* ------------------------------ Messages ------------------------------ */

export async function setInquiryStatus(id: string, fd: FormData) {
  await requireAdmin();
  const status = str(fd, "status", 20);
  if (!["nouveau", "en_cours", "traite", "archive"].includes(status)) return;
  await db().from("inquiries").update({ status }).eq("id", id);
  revalidatePath("/admin", "layout");
}

/* ------------------------------ Produits ------------------------------ */

export async function saveProduct(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd, "name", 120);
  const category = str(fd, "category", 20);
  const sizes = parseSizes(str(fd, "sizes", 2000));
  if (!name) return { ok: false, message: "Le nom est obligatoire." };
  if (!CATEGORIES.some((c) => c.key === category)) return { ok: false, message: "Choisissez une catégorie." };
  if (sizes.length === 0) return { ok: false, message: "Ajoutez au moins une taille avec son prix (ex. « Moyen | 45 »)." };

  const row: Record<string, unknown> = {
    name,
    category,
    sizes,
    description: str(fd, "description", 3000),
    palette: fd.getAll("palette").filter((x): x is string => typeof x === "string" && /^#[0-9A-Fa-f]{6}$/.test(x)).slice(0, 5),
    is_active: fd.get("is_active") === "on",
    is_featured: fd.get("is_featured") === "on",
    sort: Number(str(fd, "sort", 6)) || 0,
  };
  try {
    const main = await uploadImage(fd.get("image"), "produits");
    if (main) row.image_url = main;
    if (fd.get("remove_image") === "on" && !main) row.image_url = null;
    const extra = await Promise.all(fd.getAll("gallery").slice(0, 6).map((f) => uploadImage(f, "produits")));
    const kept = fd.getAll("keep_images").filter((x): x is string => typeof x === "string");
    if (extra.some(Boolean) || fd.has("images_touched")) row.images = [...kept, ...extra.filter((x): x is string => Boolean(x))].slice(0, 8);
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Envoi de l'image impossible." };
  }

  if (id) {
    const { error } = await db().from("products").update(row).eq("id", id);
    if (error) return { ok: false, message: error.message };
  } else {
    let slug = slugify(name) || newToken().slice(0, 8);
    const { data: exists } = await db().from("products").select("id").eq("slug", slug).maybeSingle();
    if (exists) slug = `${slug}-${newToken().slice(0, 4).toLowerCase()}`;
    const { data, error } = await db().from("products").insert({ ...row, slug }).select("id").single();
    if (error) return { ok: false, message: error.message };
    revalidatePath("/", "layout");
    redirect(`/admin/produits/${data.id}?cree=1`);
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Produit enregistré." };
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await db().from("products").delete().eq("id", id);
  revalidatePath("/", "layout");
  redirect("/admin/produits");
}

/* ------------------------------ Catalogue du configurateur ------------------------------ */

export async function saveCatalogItem(id: string | null, fd: FormData) {
  await requireAdmin();
  const name = str(fd, "name", 80);
  const kind = str(fd, "kind", 12);
  if (!name || !["fleur", "feuillage", "objet"].includes(kind)) return;
  const row: Record<string, unknown> = {
    name,
    kind,
    nature: ["fraiche", "sechee", "les_deux"].includes(str(fd, "nature", 12)) ? str(fd, "nature", 12) : "les_deux",
    colors: fd.getAll("colors").filter((x): x is string => typeof x === "string" && /^#[0-9A-Fa-f]{6}$/.test(x)).slice(0, 6),
    is_premium: fd.get("is_premium") === "on",
    is_available: fd.get("is_available") === "on",
    extra_cents: euroToCents(str(fd, "extra", 10)) ?? 0,
  };
  const img = await uploadImage(fd.get("image"), "catalogue").catch(() => null);
  if (img) row.image_url = img;
  if (id) await db().from("catalog_items").update(row).eq("id", id);
  else await db().from("catalog_items").insert({ ...row, sort: 999 });
  revalidatePath("/", "layout");
}

export async function toggleCatalogAvailability(id: string, available: boolean) {
  await requireAdmin();
  await db().from("catalog_items").update({ is_available: available }).eq("id", id);
  revalidatePath("/", "layout");
}

export async function deleteCatalogItem(id: string) {
  await requireAdmin();
  await db().from("catalog_items").delete().eq("id", id);
  revalidatePath("/", "layout");
}

/* ------------------------------ Types de composition ------------------------------ */

export async function saveCompositionType(id: string | null, fd: FormData) {
  await requireAdmin();
  const name = str(fd, "name", 80);
  const sizes = parseRanges(str(fd, "sizes", 2000));
  if (!name || sizes.length === 0) return;
  const row = {
    name,
    description: str(fd, "description", 300),
    nature: ["fraiche", "sechee", "les_deux"].includes(str(fd, "nature", 12)) ? str(fd, "nature", 12) : "les_deux",
    sizes,
    is_active: fd.get("is_active") === "on",
  };
  if (id) await db().from("composition_types").update(row).eq("id", id);
  else await db().from("composition_types").insert({ ...row, slug: `${slugify(name)}-${newToken().slice(0, 4).toLowerCase()}`, sort: 999 });
  revalidatePath("/", "layout");
}

export async function savePremiumPrice(fd: FormData) {
  await requireAdmin();
  const cents = euroToCents(str(fd, "premium", 10));
  if (cents === null) return;
  await db().from("settings").update({ premium_flower_cents: cents, updated_at: new Date().toISOString() }).eq("id", 1);
  revalidatePath("/", "layout");
}

/* ------------------------------ Galerie ------------------------------ */

export async function addGalleryItems(fd: FormData) {
  await requireAdmin();
  const caption = str(fd, "caption", 200);
  const urls = (await Promise.all(fd.getAll("images").slice(0, 12).map((f) => uploadImage(f, "galerie").catch(() => null)))).filter(Boolean);
  if (urls.length) await db().from("gallery_items").insert(urls.map((u) => ({ image_url: u, caption })));
  revalidatePath("/", "layout");
}

export async function deleteGalleryItem(id: string) {
  await requireAdmin();
  await db().from("gallery_items").delete().eq("id", id);
  revalidatePath("/", "layout");
}

/* ------------------------------ Réglages ------------------------------ */

export async function saveSettings(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const opening: Record<string, string[]> = {};
  for (const d of ["0", "1", "2", "3", "4", "5", "6"]) {
    opening[d] = str(fd, `opening_${d}`, 300)
      .split(/[,;\s]+/)
      .map((s) => s.trim().toLowerCase().replace(/h(\d{2})?$/, (_m, mm) => `:${mm ?? "00"}`))
      .map((s) => (/^\d{1,2}$/.test(s) ? `${s}:00` : s))
      .map((s) => s.replace(/^(\d):/, "0$1:"))
      .filter((s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s))
      .sort();
  }
  const closures = str(fd, "closures", 3000)
    .split(/[\n,;\s]+/)
    .filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s));
  const row = {
    pickup_address: str(fd, "pickup_address", 300),
    pickup_info: str(fd, "pickup_info", 500),
    phone: str(fd, "phone", 40),
    contact_email: str(fd, "contact_email", 200),
    about_text: str(fd, "about_text", 4000),
    announcement: str(fd, "announcement", 160),
    announcement_link: /^\/[\w\-/#?=&]*$/.test(str(fd, "announcement_link", 200)) ? str(fd, "announcement_link", 200) : "",
    lead_days_shop: Math.max(0, Math.min(30, Number(str(fd, "lead_days_shop", 3)) || 0)),
    lead_days_custom: Math.max(0, Math.min(60, Number(str(fd, "lead_days_custom", 3)) || 0)),
    opening,
    closures,
    updated_at: new Date().toISOString(),
  };
  const { error } = await db().from("settings").upsert({ id: 1, ...row });
  if (error) return { ok: false, message: error.message };
  revalidatePath("/", "layout");
  return { ok: true, message: "Réglages enregistrés." };
}
