"use server";

import { db, isDbConfigured } from "@/lib/supabase/server";
import { getCatalog, getCompositionTypes, getSettings } from "@/lib/data";
import { estimateRange } from "@/lib/pricing";
import { isValidSlot } from "@/lib/slots";
import { clean, cleanList, isEmail } from "@/lib/validate";
import { baseUrl, newToken } from "@/lib/site";
import { button, esc, notifyFlorist, sendEmail } from "@/lib/email";
import { longDate, range, slotLabel } from "@/lib/format";
import { SWATCHES } from "@/lib/colors";

export type CustomPayload = {
  occasion: string;
  recipient: string;
  typeSlug: string;
  sizeKey: string;
  nature: "fraiche" | "sechee" | "mix";
  colors: string[];
  flowers: string[];
  foliage: string[];
  objects: string[];
  visualUrl: string | null;
  cardWanted: boolean;
  cardMessage: string;
  wishes: string;
  pickupDate: string;
  pickupSlot: string;
  name: string;
  email: string;
  phone: string;
};

export type SubmitResult = { ok: true; token: string } | { ok: false; message: string; errors?: Record<string, string> };

export async function submitCustomRequest(p: CustomPayload): Promise<SubmitResult> {
  const [types, catalog, settings] = await Promise.all([getCompositionTypes(), getCatalog(), getSettings()]);

  const type = types.find((t) => t.slug === clean(p.typeSlug, 60));
  const size = type?.sizes.find((s) => s.key === clean(p.sizeKey, 10));
  const pick = (names: unknown, kind: "fleur" | "feuillage" | "objet", max: number) => {
    const wanted = cleanList(names, max, 80);
    return catalog.filter((c) => c.kind === kind && wanted.includes(c.name));
  };
  const flowers = pick(p.flowers, "fleur", 8);
  const foliage = pick(p.foliage, "feuillage", 4);
  const objects = pick(p.objects, "objet", 4);
  const colors = cleanList(p.colors, 4, 30).filter((c) => SWATCHES.some((s) => s.name === c));
  const nature = ["fraiche", "sechee", "mix"].includes(p.nature) ? p.nature : "fraiche";

  const errors: Record<string, string> = {};
  if (!type || !size) errors.type = "Choisissez un type de composition et une taille.";
  if (flowers.length === 0) errors.flowers = "Choisissez au moins une fleur.";
  const name = clean(p.name, 120);
  const email = clean(p.email, 200);
  if (!name) errors.name = "Indiquez votre nom.";
  if (!isEmail(email)) errors.email = "Adresse e-mail invalide.";
  if (!isValidSlot(settings, settings.lead_days_custom, clean(p.pickupDate, 10), clean(p.pickupSlot, 5))) {
    errors.pickup = "Choisissez un jour et un créneau de retrait disponibles.";
  }
  if (Object.keys(errors).length) return { ok: false, message: "Il manque quelques informations.", errors };

  const est = estimateRange({ type, sizeKey: size!.key, flowers, objects, premiumFlowerCents: settings.premium_flower_cents })!;

  if (!isDbConfigured()) {
    return { ok: false, message: "Le site est en mode démonstration : les demandes ne sont pas encore enregistrées." };
  }

  // On n'accepte que des visuels hébergés sur notre propre stockage.
  const storagePrefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`;
  const visualUrl = typeof p.visualUrl === "string" && p.visualUrl.startsWith(storagePrefix) ? p.visualUrl.slice(0, 500) : null;

  const token = newToken();
  const row = {
    token,
    occasion: clean(p.occasion, 80),
    recipient: clean(p.recipient, 120),
    composition_type: type!.name,
    composition_size: size!.label,
    nature,
    colors,
    flowers: flowers.map((f) => f.name),
    foliage: foliage.map((f) => f.name),
    objects: objects.map((o) => o.name),
    wishes: clean(p.wishes, 1500),
    min_cents: est.min,
    max_cents: est.max,
    card_wanted: Boolean(p.cardWanted),
    card_message: p.cardWanted ? clean(p.cardMessage, 300) : "",
    visual_url: visualUrl,
    pickup_date: p.pickupDate,
    pickup_slot: p.pickupSlot,
    customer_name: name,
    customer_email: email,
    customer_phone: clean(p.phone, 40),
  };

  const { data, error } = await db().from("custom_requests").insert(row).select("number").single();
  if (error) {
    console.error(error);
    return { ok: false, message: "L'envoi a échoué. Réessayez dans un instant." };
  }

  const link = `${baseUrl()}/demande/${token}`;
  const recap = `<p><strong>${esc(row.composition_type)}</strong> (${esc(row.composition_size)}) · ${esc(row.flowers.join(", "))}</p>
    <p>Fourchette indicative : <strong>${esc(range(est.min, est.max))}</strong></p>
    <p>Retrait souhaité : ${esc(longDate(row.pickup_date))}, ${esc(slotLabel(row.pickup_slot))}</p>`;

  await Promise.all([
    sendEmail(
      email,
      `Votre demande n°${data.number} est bien arrivée`,
      `<p>Bonjour ${esc(name)},</p><p>Merci pour votre demande de composition ! Elisabeth l'étudie et vous confirme le prix très vite.</p>${recap}${button(link, "Suivre ma demande")}`,
    ),
    notifyFlorist(
      `Nouvelle composition à étudier (n°${data.number})`,
      `<p>De ${esc(name)} (${esc(email)}${row.customer_phone ? `, ${esc(row.customer_phone)}` : ""})</p>${recap}${button(`${baseUrl()}/admin/demandes`, "Ouvrir l'espace de gestion")}`,
    ),
  ]);

  return { ok: true, token };
}
