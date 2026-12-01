"use server";

import { redirect } from "next/navigation";
import { db, isDbConfigured } from "@/lib/supabase/server";
import { getProducts, getSettings } from "@/lib/data";
import { isValidSlot } from "@/lib/slots";
import { clean, isEmail } from "@/lib/validate";
import { baseUrl, newToken } from "@/lib/site";
import { isStripeConfigured } from "@/lib/stripe";
import { createCheckout } from "@/lib/payments";
import { button, esc, notifyFlorist, sendEmail } from "@/lib/email";
import { euros, longDate, slotLabel } from "@/lib/format";

export type CheckoutPayload = {
  lines: { productId: string; sizeLabel: string; quantity: number }[];
  name: string;
  email: string;
  phone: string;
  pickupDate: string;
  pickupSlot: string;
  cardMessage: string;
  note: string;
  paymentMethod: "carte" | "especes";
  acceptCgv: boolean;
};

export type CheckoutResult = { ok: false; message: string; errors?: Record<string, string> };

export async function placeOrder(p: CheckoutPayload): Promise<CheckoutResult> {
  if (!isDbConfigured()) return { ok: false, message: "Le site est en mode démonstration : les commandes ne sont pas encore enregistrées." };

  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  const errors: Record<string, string> = {};

  // Recalcul des prix côté serveur : on ne fait jamais confiance au panier du navigateur.
  const items = (Array.isArray(p.lines) ? p.lines : []).slice(0, 30).flatMap((l) => {
    const product = products.find((x) => x.id === l.productId);
    const size = product?.sizes.find((s) => s.label === l.sizeLabel);
    const qty = Math.round(Number(l.quantity));
    if (!product || !size || !(qty >= 1 && qty <= 20)) return [];
    return [{ product_id: product.id, name: product.name, size_label: size.label, unit_cents: size.price_cents, quantity: qty }];
  });
  if (items.length === 0) errors.cart = "Votre panier est vide ou contient des articles qui ne sont plus disponibles.";

  const name = clean(p.name, 120);
  const email = clean(p.email, 200);
  const phone = clean(p.phone, 40);
  if (!name) errors.name = "Indiquez votre nom.";
  if (!isEmail(email)) errors.email = "Adresse e-mail invalide.";
  if (!phone) errors.phone = "Indiquez un téléphone, au cas où.";
  if (!isValidSlot(settings, settings.lead_days_shop, clean(p.pickupDate, 10), clean(p.pickupSlot, 5))) errors.pickup = "Choisissez un jour et un créneau de retrait disponibles.";
  const method = p.paymentMethod === "carte" && isStripeConfigured() ? "carte" : p.paymentMethod === "especes" ? "especes" : null;
  if (!method) errors.payment = "Choisissez un mode de paiement.";
  if (!p.acceptCgv) errors.cgv = "Merci d'accepter les conditions générales de vente.";
  if (Object.keys(errors).length) return { ok: false, message: "Quelques informations sont à vérifier.", errors };

  const total = items.reduce((s, i) => s + i.unit_cents * i.quantity, 0);
  const token = newToken();
  const { data: order, error } = await db()
    .from("orders")
    .insert({
      token,
      status: method === "carte" ? "en_attente_paiement" : "a_payer_sur_place",
      payment_method: method,
      customer_name: name,
      customer_email: email,
      customer_phone: phone,
      pickup_date: p.pickupDate,
      pickup_slot: p.pickupSlot,
      card_message: clean(p.cardMessage, 300),
      note: clean(p.note, 1000),
      total_cents: total,
    })
    .select("id, number")
    .single();
  if (error || !order) {
    console.error(error);
    return { ok: false, message: "La commande n'a pas pu être enregistrée. Réessayez dans un instant." };
  }
  const { error: itemsError } = await db().from("order_items").insert(items.map((i) => ({ ...i, order_id: order.id })));
  if (itemsError) {
    console.error(itemsError);
    await db().from("orders").delete().eq("id", order.id);
    return { ok: false, message: "La commande n'a pas pu être enregistrée. Réessayez dans un instant." };
  }

  if (method === "carte") {
    let url: string | null = null;
    try {
      const session = await createCheckout({
        kind: "order",
        id: order.id,
        token,
        email,
        lines: items.map((i) => ({ name: i.name, description: i.size_label, unit_cents: i.unit_cents, quantity: i.quantity })),
      });
      await db().from("orders").update({ stripe_session_id: session.id }).eq("id", order.id);
      url = session.url;
    } catch (e) {
      console.error("Stripe", e);
      return { ok: false, message: "Le paiement en ligne est momentanément indisponible. Vous pouvez choisir le paiement au retrait." };
    }
    if (url) redirect(url);
  }

  // Espèces au retrait : la commande est confirmée tout de suite.
  const link = `${baseUrl()}/commande/${token}`;
  const when = `${longDate(p.pickupDate)}, ${slotLabel(p.pickupSlot)}`;
  const list = items.map((i) => `<li>${i.quantity} × ${esc(i.name)} (${esc(i.size_label)}) · ${euros(i.unit_cents * i.quantity)}</li>`).join("");
  await Promise.all([
    sendEmail(email, `Commande n°${order.number} confirmée`, `<p>Bonjour ${esc(name)},</p><p>Merci pour votre commande ! À régler en espèces au retrait : <strong>${euros(total)}</strong>.</p><ul>${list}</ul><p>Retrait : <strong>${esc(when)}</strong></p>${button(link, "Voir ma commande")}`),
    notifyFlorist(`Nouvelle commande n°${order.number} (espèces, ${euros(total)})`, `<p>${esc(name)} · ${esc(phone)} · retrait le ${esc(when)}</p><ul>${list}</ul>`),
  ]);
  redirect(`/commande/${token}?nouvelle=1`);
}
