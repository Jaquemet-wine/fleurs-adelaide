import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db, isDbConfigured } from "@/lib/supabase/server";
import { getSettings } from "@/lib/data";
import { syncFromSessionId } from "@/lib/payments";
import { isStripeConfigured } from "@/lib/stripe";
import { ORDER_STATUS_LABEL, type Order } from "@/lib/types";
import { euros, longDate, slotLabel } from "@/lib/format";
import { retryOrderPayment, switchOrderToCash } from "@/app/actions/payment";
import { ClearCart } from "@/components/cart/ClearCart";
import { StatusSteps } from "@/components/StatusSteps";
import { Bloom } from "@/components/Deco";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ma commande", robots: { index: false } };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ paiement?: string; session_id?: string; nouvelle?: string }>;
}) {
  const { token } = await params;
  const sp = await searchParams;
  if (!isDbConfigured() || !/^[A-Za-z0-9_-]{10,64}$/.test(token)) notFound();
  if (sp.paiement === "ok") await syncFromSessionId(sp.session_id);

  const [{ data }, settings] = await Promise.all([db().from("orders").select("*, order_items(*)").eq("token", token).maybeSingle(), getSettings()]);
  if (!data) notFound();
  const order = data as Order;
  const confirmed = order.status !== "en_attente_paiement" && order.status !== "annulee";
  const stepIndex = { en_attente_paiement: 0, payee: 1, a_payer_sur_place: 1, prete: 2, retiree: 3, annulee: 0 }[order.status];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      {(sp.nouvelle || sp.paiement === "ok") && confirmed && <ClearCart />}
      <div className="card-pop relative overflow-hidden rounded-[40px] bg-white p-8 sm:p-12">
        <Bloom className="absolute -top-8 -right-8 h-32 w-32" color="#E0218A" center="#FFC21A" />
        <p className="font-bold tracking-widest text-fuchsia uppercase">Commande n°{order.number}</p>
        <h1 className="mt-2 text-4xl font-black">
          {confirmed ? `Merci ${order.customer_name.split(" ")[0]} !` : order.status === "annulee" ? "Commande annulée" : "Paiement en attente"}
        </h1>
        <p className="mt-3 text-lg">
          Statut : <strong>{ORDER_STATUS_LABEL[order.status]}</strong>
        </p>
        {order.status !== "annulee" && <StatusSteps steps={["Commande", "Confirmée", "Prête", "Retirée"]} current={stepIndex} />}

        {sp.paiement === "annule" && order.status === "en_attente_paiement" && (
          <p className="mt-6 rounded-2xl bg-orange-light p-4">Le paiement a été interrompu. Vous pouvez réessayer, ou payer en espèces au retrait.</p>
        )}
        {order.status === "en_attente_paiement" && (
          <div className="mt-6 flex flex-wrap gap-3">
            {isStripeConfigured() && (
              <form action={retryOrderPayment.bind(null, token)}>
                <button className="btn btn-roi">Payer en ligne</button>
              </form>
            )}
            <form action={switchOrderToCash.bind(null, token)}>
              <button className="btn btn-ghost">Payer en espèces au retrait</button>
            </form>
          </div>
        )}

        <div className="mt-8 grid gap-4 rounded-[28px] bg-roi p-6 text-white">
          <p className="text-sm font-bold tracking-widest uppercase opacity-80">Retrait à l&apos;atelier</p>
          <p className="font-display text-2xl font-bold">
            {longDate(order.pickup_date)}, {slotLabel(order.pickup_slot)}
          </p>
          <p>{settings.pickup_address}</p>
          {order.status === "a_payer_sur_place" && <p className="rounded-xl bg-soleil p-3 font-bold text-encre">À régler en espèces au retrait : {euros(order.total_cents)}</p>}
        </div>

        <ul className="mt-8 grid gap-2">
          {order.order_items?.map((i) => (
            <li key={i.id} className="flex justify-between gap-3 border-b border-encre/10 pb-2">
              <span>
                {i.quantity} × {i.name} <span className="text-gris">({i.size_label})</span>
              </span>
              <span className="font-bold">{euros(i.unit_cents * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between text-xl font-black">
          <span>Total</span>
          <span>{euros(order.total_cents)}</span>
        </p>
        {order.card_message && (
          <p className="mt-6 rounded-2xl bg-rose-light p-4">
            <strong>Votre mot :</strong> « {order.card_message} »
          </p>
        )}
        <p className="mt-8 text-sm text-gris">Gardez ce lien pour suivre votre commande. Un e-mail de confirmation vous a aussi été envoyé.</p>
        <Link href="/boutique" className="btn btn-ghost btn-sm mt-6">
          Retour à la boutique
        </Link>
      </div>
    </div>
  );
}
