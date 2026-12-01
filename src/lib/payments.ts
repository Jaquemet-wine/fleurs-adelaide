import "server-only";
import type Stripe from "stripe";
import { stripe } from "./stripe";
import { db } from "./supabase/server";
import { baseUrl } from "./site";
import { button, esc, notifyFlorist, sendEmail } from "./email";
import { euros, longDate, slotLabel } from "./format";

type Kind = "order" | "request";

export async function createCheckout(opts: {
  kind: Kind;
  id: string;
  token: string;
  email: string;
  lines: { name: string; description?: string; unit_cents: number; quantity: number }[];
}): Promise<Stripe.Checkout.Session> {
  const path = opts.kind === "order" ? `/commande/${opts.token}` : `/demande/${opts.token}`;
  return stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: opts.email,
    locale: "fr",
    line_items: opts.lines.map((l) => ({
      quantity: l.quantity,
      price_data: {
        currency: "eur",
        unit_amount: l.unit_cents,
        product_data: { name: l.name, ...(l.description ? { description: l.description } : {}) },
      },
    })),
    metadata: { kind: opts.kind, id: opts.id },
    payment_intent_data: { metadata: { kind: opts.kind, id: opts.id } },
    success_url: `${baseUrl()}${path}?paiement=ok&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl()}${path}?paiement=annule`,
  });
}

/**
 * Marque la commande/demande comme payée si la session Stripe est réglée.
 * Idempotent : appelé par le webhook ET au retour sur la page de suivi.
 */
export async function syncPaidSession(session: Stripe.Checkout.Session): Promise<boolean> {
  if (session.payment_status !== "paid") return false;
  const kind = session.metadata?.kind as Kind | undefined;
  const id = session.metadata?.id;
  if (!kind || !id) return false;

  const table = kind === "order" ? "orders" : "custom_requests";
  const from = kind === "order" ? ["en_attente_paiement"] : ["prix_confirme"];
  const { data } = await db()
    .from(table)
    .update({ status: "payee", payment_method: "carte", paid_at: new Date().toISOString(), stripe_session_id: session.id })
    .eq("id", id)
    .in("status", from)
    .select("*")
    .maybeSingle();

  if (data) await notifyPaid(kind, data);
  return true;
}

export async function syncFromSessionId(sessionId: string | undefined) {
  if (!sessionId || !sessionId.startsWith("cs_")) return;
  try {
    const session = await stripe().checkout.sessions.retrieve(sessionId);
    await syncPaidSession(session);
  } catch (e) {
    console.error("Vérification du paiement", e);
  }
}

type Row = { number: number; token: string; customer_name: string; customer_email: string; pickup_date: string; pickup_slot: string; total_cents?: number; final_cents?: number };

async function notifyPaid(kind: Kind, row: Row) {
  const amount = euros(kind === "order" ? row.total_cents! : row.final_cents!);
  const link = `${baseUrl()}${kind === "order" ? "/commande" : "/demande"}/${row.token}`;
  const when = `${longDate(row.pickup_date)}, ${slotLabel(row.pickup_slot)}`;
  await Promise.all([
    sendEmail(
      row.customer_email,
      `Paiement reçu, merci ! (n°${row.number})`,
      `<p>Bonjour ${esc(row.customer_name)},</p><p>Votre paiement de <strong>${amount}</strong> est bien reçu. Rendez-vous à l'atelier le <strong>${esc(when)}</strong>.</p>${button(link, "Voir ma commande")}`,
    ),
    notifyFlorist(`Paiement reçu : ${kind === "order" ? "commande" : "composition"} n°${row.number} (${amount})`, `<p>${esc(row.customer_name)} · retrait le ${esc(when)}</p>`),
  ]);
}
