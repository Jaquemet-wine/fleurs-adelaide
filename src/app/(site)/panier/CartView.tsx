"use client";

import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { FlowerArt } from "@/components/FlowerArt";
import { euros } from "@/lib/format";

export function CartView() {
  const { lines, ready, totalCents, setQuantity, remove } = useCart();

  if (!ready) return <p className="mt-10">Chargement du panier…</p>;

  if (lines.length === 0) {
    return (
      <div className="card-pop mt-10 rounded-[36px] bg-white p-10 text-center">
        <p className="font-display text-2xl font-bold">Votre panier est vide… pour l&apos;instant !</p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link href="/boutique" className="btn btn-roi">
            Aller à la boutique
          </Link>
          <Link href="/creer" className="btn btn-soleil">
            Créer mon bouquet
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
      <ul className="grid gap-4">
        {lines.map((l) => (
          <li key={`${l.productId}-${l.sizeLabel}`} className="card-pop flex flex-wrap items-center gap-5 rounded-[28px] bg-white p-4">
            <div className="shape-petal h-24 w-20 shrink-0 overflow-hidden border-2 border-encre">
              {l.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={l.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <FlowerArt seed={l.slug} palette={l.palette} className="h-full w-full" />
              )}
            </div>
            <div className="min-w-40 flex-1">
              <Link href={`/boutique/${l.slug}`} className="font-display text-xl font-bold hover:underline">
                {l.name}
              </Link>
              <p className="text-gris">
                {l.sizeLabel} · {euros(l.unitCents)}
              </p>
            </div>
            <div className="flex items-center rounded-full border-2 border-encre">
              <button type="button" className="h-11 w-11 text-lg font-bold" onClick={() => setQuantity(l.productId, l.sizeLabel, l.quantity - 1)} aria-label={`Retirer un ${l.name}`}>
                −
              </button>
              <span className="w-8 text-center font-bold">{l.quantity}</span>
              <button type="button" className="h-11 w-11 text-lg font-bold" onClick={() => setQuantity(l.productId, l.sizeLabel, l.quantity + 1)} aria-label={`Ajouter un ${l.name}`}>
                +
              </button>
            </div>
            <p className="w-20 text-right font-bold">{euros(l.unitCents * l.quantity)}</p>
            <button type="button" className="text-sm font-medium underline" onClick={() => remove(l.productId, l.sizeLabel)}>
              Supprimer
            </button>
          </li>
        ))}
      </ul>

      <aside className="card-pop h-fit rounded-[32px] bg-soleil p-6">
        <div className="flex items-baseline justify-between">
          <span className="font-bold">Total</span>
          <span className="font-display text-3xl font-black">{euros(totalCents)}</span>
        </div>
        <p className="mt-2 text-sm">Retrait à l&apos;atelier. Paiement en ligne ou en espèces au retrait.</p>
        <Link href="/commande" className="btn btn-roi mt-6 w-full">
          Commander
        </Link>
        <Link href="/boutique" className="mt-4 block text-center text-sm font-medium underline">
          Continuer mes achats
        </Link>
      </aside>
    </div>
  );
}
