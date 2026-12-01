"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { placeOrder, type CheckoutResult } from "@/app/actions/checkout";
import { euros, longDate, slotLabel } from "@/lib/format";

type Props = { dates: { date: string; slots: string[] }[]; stripeEnabled: boolean; address: string; demo: boolean };

export function CheckoutForm({ dates, stripeEnabled, address, demo }: Props) {
  const { lines, ready, totalCents } = useCart();
  const [pickupDate, setPickupDate] = useState("");
  const [pickupSlot, setPickupSlot] = useState("");
  const [method, setMethod] = useState<"carte" | "especes">(stripeEnabled ? "carte" : "especes");
  const [result, setResult] = useState<CheckoutResult | null>(null);
  const [pending, startTransition] = useTransition();
  const slots = dates.find((d) => d.date === pickupDate)?.slots ?? [];
  const err = (k: string) => result?.errors?.[k];

  if (!ready) return <p className="mt-10">Chargement…</p>;
  if (lines.length === 0) {
    return (
      <p className="mt-10 text-lg">
        Votre panier est vide. <Link href="/boutique" className="font-bold underline">Retour à la boutique</Link>
      </p>
    );
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setResult(null);
    startTransition(async () => {
      const res = await placeOrder({
        lines: lines.map((l) => ({ productId: l.productId, sizeLabel: l.sizeLabel, quantity: l.quantity })),
        name: String(fd.get("name") ?? ""),
        email: String(fd.get("email") ?? ""),
        phone: String(fd.get("phone") ?? ""),
        cardMessage: String(fd.get("card_message") ?? ""),
        note: String(fd.get("note") ?? ""),
        pickupDate,
        pickupSlot,
        paymentMethod: method,
        acceptCgv: fd.get("cgv") === "on",
      });
      // En cas de succès, le serveur redirige (Stripe ou page de suivi) : on ne revient ici qu'en cas d'erreur.
      if (res) setResult(res);
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]" noValidate>
      <div className="grid gap-8">
        <fieldset className="card-pop grid gap-4 rounded-[32px] bg-white p-6 sm:p-8">
          <legend className="sr-only">Retrait</legend>
          <h2 className="text-2xl font-black">1. Le retrait</h2>
          <p className="text-gris">À l&apos;atelier : {address}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">
              Jour
              <select className="input" value={pickupDate} onChange={(e) => { setPickupDate(e.target.value); setPickupSlot(""); }} aria-invalid={!!err("pickup")}>
                <option value="">Choisir un jour</option>
                {dates.map((d) => (
                  <option key={d.date} value={d.date}>{longDate(d.date)}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Créneau
              <select className="input" value={pickupSlot} onChange={(e) => setPickupSlot(e.target.value)} disabled={!pickupDate} aria-invalid={!!err("pickup")}>
                <option value="">{pickupDate ? "Choisir un créneau" : "Choisissez d'abord un jour"}</option>
                {slots.map((s) => (
                  <option key={s} value={s}>{slotLabel(s)}</option>
                ))}
              </select>
            </label>
          </div>
          {err("pickup") && <p className="font-medium text-fuchsia">{err("pickup")}</p>}
        </fieldset>

        <fieldset className="card-pop grid gap-4 rounded-[32px] bg-white p-6 sm:p-8">
          <legend className="sr-only">Coordonnées</legend>
          <h2 className="text-2xl font-black">2. Vos coordonnées</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field sm:col-span-2">
              Nom et prénom
              <input className="input" name="name" autoComplete="name" aria-invalid={!!err("name")} />
              {err("name") && <span className="text-sm text-fuchsia">{err("name")}</span>}
            </label>
            <label className="field">
              E-mail
              <input className="input" type="email" name="email" autoComplete="email" aria-invalid={!!err("email")} />
              {err("email") && <span className="text-sm text-fuchsia">{err("email")}</span>}
            </label>
            <label className="field">
              Téléphone
              <input className="input" type="tel" name="phone" autoComplete="tel" aria-invalid={!!err("phone")} />
              {err("phone") && <span className="text-sm text-fuchsia">{err("phone")}</span>}
            </label>
            <label className="field sm:col-span-2">
              Un mot à glisser avec les fleurs ? <span className="text-sm font-normal text-gris">(facultatif)</span>
              <textarea className="input" name="card_message" maxLength={250} placeholder="Joyeux anniversaire !" />
            </label>
            <label className="field sm:col-span-2">
              Une remarque pour Elisabeth ? <span className="text-sm font-normal text-gris">(facultatif)</span>
              <textarea className="input" name="note" maxLength={1000} />
            </label>
          </div>
        </fieldset>

        <fieldset className="card-pop grid gap-4 rounded-[32px] bg-white p-6 sm:p-8">
          <legend className="sr-only">Paiement</legend>
          <h2 className="text-2xl font-black">3. Le paiement</h2>
          <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
            <button
              type="button"
              role="radio"
              aria-checked={method === "carte"}
              disabled={!stripeEnabled}
              onClick={() => setMethod("carte")}
              className={`rounded-[22px] border-2 border-encre p-5 text-left disabled:opacity-40 ${method === "carte" ? "bg-roi text-white" : "bg-creme"}`}
            >
              <span className="block text-lg font-bold">Carte bancaire, en ligne</span>
              <span className="text-sm opacity-85">{stripeEnabled ? "Paiement sécurisé par Stripe" : "Bientôt disponible"}</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={method === "especes"}
              onClick={() => setMethod("especes")}
              className={`rounded-[22px] border-2 border-encre p-5 text-left ${method === "especes" ? "bg-roi text-white" : "bg-creme"}`}
            >
              <span className="block text-lg font-bold">Espèces, au retrait</span>
              <span className="text-sm opacity-85">Vous réglez à l&apos;atelier</span>
            </button>
          </div>
          {err("payment") && <p className="font-medium text-fuchsia">{err("payment")}</p>}
          <label className="flex items-start gap-3">
            <input type="checkbox" name="cgv" className="mt-1 h-5 w-5 accent-roi" aria-invalid={!!err("cgv")} />
            <span>
              J&apos;accepte les <Link href="/cgv" className="font-bold underline" target="_blank">conditions générales de vente</Link>.
            </span>
          </label>
          {err("cgv") && <p className="font-medium text-fuchsia">{err("cgv")}</p>}
        </fieldset>
      </div>

      <aside className="card-pop h-fit rounded-[32px] bg-soleil p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-xl font-bold">Récapitulatif</h2>
        <ul className="mt-4 grid gap-2 text-sm">
          {lines.map((l) => (
            <li key={`${l.productId}-${l.sizeLabel}`} className="flex justify-between gap-3">
              <span>
                {l.quantity} × {l.name} <span className="opacity-70">({l.sizeLabel})</span>
              </span>
              <span className="font-bold">{euros(l.unitCents * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-baseline justify-between border-t-2 border-encre pt-4">
          <span className="font-bold">Total</span>
          <span className="font-display text-3xl font-black">{euros(totalCents)}</span>
        </div>
        {pickupDate && pickupSlot && (
          <p className="mt-3 text-sm">
            Retrait le {longDate(pickupDate)}, {slotLabel(pickupSlot)}
          </p>
        )}
        <button className="btn btn-roi mt-6 w-full" disabled={pending}>
          {pending ? "Un instant…" : method === "carte" ? "Payer en ligne" : "Valider ma commande"}
        </button>
        {result && !result.ok && (
          <p className="mt-3 text-sm font-bold text-encre" role="alert">
            {result.message} {err("cart")}
          </p>
        )}
        {demo && <p className="mt-3 text-xs">Mode démonstration : la commande ne sera pas enregistrée.</p>}
      </aside>
    </form>
  );
}
