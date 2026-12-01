"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/supabase/server";
import { isStripeConfigured } from "@/lib/stripe";
import { createCheckout } from "@/lib/payments";
import { esc, notifyFlorist, sendEmail, button } from "@/lib/email";
import { baseUrl } from "@/lib/site";
import { euros, longDate, slotLabel } from "@/lib/format";

function validToken(t: unknown): t is string {
  return typeof t === "string" && /^[A-Za-z0-9_-]{10,64}$/.test(t);
}

/* ------------------------- Commandes boutique ------------------------- */

export async function retryOrderPayment(token: string) {
  if (!validToken(token) || !isStripeConfigured()) return;
  const { data: order } = await db().from("orders").select("*, order_items(*)").eq("token", token).maybeSingle();
  if (!order || order.status !== "en_attente_paiement") redirect(`/commande/${token}`);
  const session = await createCheckout({
    kind: "order",
    id: order.id,
    token,
    email: order.customer_email,
    lines: order.order_items.map((i: { name: string; size_label: string; unit_cents: number; quantity: number }) => ({ name: i.name, description: i.size_label, unit_cents: i.unit_cents, quantity: i.quantity })),
  });
  await db().from("orders").update({ stripe_session_id: session.id }).eq("id", order.id);
  redirect(session.url!);
}

export async function switchOrderToCash(token: string) {
  if (!validToken(token)) return;
  const { data } = await db()
    .from("orders")
    .update({ status: "a_payer_sur_place", payment_method: "especes" })
    .eq("token", token)
    .eq("status", "en_attente_paiement")
    .select("*")
    .maybeSingle();
  if (data) {
    const when = `${longDate(data.pickup_date)}, ${slotLabel(data.pickup_slot)}`;
    await Promise.all([
      sendEmail(data.customer_email, `Commande n°${data.number} confirmée`, `<p>Bonjour ${esc(data.customer_name)},</p><p>Votre commande est confirmée, à régler en espèces au retrait : <strong>${euros(data.total_cents)}</strong>, le <strong>${esc(when)}</strong>.</p>${button(`${baseUrl()}/commande/${token}`, "Voir ma commande")}`),
      notifyFlorist(`Commande n°${data.number} : paiement en espèces au retrait (${euros(data.total_cents)})`, `<p>${esc(data.customer_name)} · retrait le ${esc(when)}</p>`),
    ]);
  }
  redirect(`/commande/${token}`);
}

/* --------------------- Compositions personnalisées --------------------- */

export async function payRequestOnline(token: string) {
  if (!validToken(token) || !isStripeConfigured()) return;
  const { data: req } = await db().from("custom_requests").select("*").eq("token", token).maybeSingle();
  if (!req || req.status !== "prix_confirme" || !req.final_cents) redirect(`/demande/${token}`);
  const session = await createCheckout({
    kind: "request",
    id: req.id,
    token,
    email: req.customer_email,
    lines: [{ name: `${req.composition_type} sur mesure (${req.composition_size})`, description: req.flowers.join(", ").slice(0, 300), unit_cents: req.final_cents, quantity: 1 }],
  });
  await db().from("custom_requests").update({ stripe_session_id: session.id }).eq("id", req.id);
  redirect(session.url!);
}

export async function payRequestCash(token: string) {
  if (!validToken(token)) return;
  const { data } = await db()
    .from("custom_requests")
    .update({ status: "a_payer_sur_place", payment_method: "especes" })
    .eq("token", token)
    .eq("status", "prix_confirme")
    .select("*")
    .maybeSingle();
  if (data) {
    const when = `${longDate(data.pickup_date)}, ${slotLabel(data.pickup_slot)}`;
    await Promise.all([
      sendEmail(data.customer_email, `Composition n°${data.number} confirmée`, `<p>Bonjour ${esc(data.customer_name)},</p><p>C'est noté ! Votre composition est confirmée, à régler en espèces au retrait : <strong>${euros(data.final_cents)}</strong>, le <strong>${esc(when)}</strong>.</p>${button(`${baseUrl()}/demande/${token}`, "Voir ma demande")}`),
      notifyFlorist(`Composition n°${data.number} acceptée : espèces au retrait (${euros(data.final_cents)})`, `<p>${esc(data.customer_name)} · retrait le ${esc(when)}</p>`),
    ]);
  }
  redirect(`/demande/${token}`);
}
