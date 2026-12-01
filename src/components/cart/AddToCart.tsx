"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { euros } from "@/lib/format";
import type { ProductSize } from "@/lib/types";

type Props = {
  product: { id: string; slug: string; name: string; palette: string[]; imageUrl: string | null };
  sizes: ProductSize[];
};

export function AddToCart({ product, sizes }: Props) {
  const { add } = useCart();
  const [size, setSize] = useState(sizes[0]?.label ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const current = sizes.find((s) => s.label === size) ?? sizes[0];

  if (!current) return <p className="mt-8">Ce produit n&apos;est pas disponible pour le moment.</p>;

  return (
    <div className="mt-8">
      {sizes.length > 1 && (
        <fieldset>
          <legend className="font-bold">Taille</legend>
          <div className="mt-3 flex flex-wrap gap-3" role="radiogroup">
            {sizes.map((s) => (
              <button
                key={s.label}
                type="button"
                role="radio"
                aria-checked={s.label === size}
                className="chip"
                onClick={() => {
                  setSize(s.label);
                  setAdded(false);
                }}
              >
                {s.label} · {euros(s.price_cents)}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <p className="font-display text-4xl font-black text-roi">{euros(current.price_cents * qty)}</p>
        <div className="flex items-center rounded-full border-2 border-encre bg-white">
          <button type="button" className="h-12 w-12 text-xl font-bold" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Diminuer la quantité">
            −
          </button>
          <span className="w-8 text-center font-bold" aria-live="polite">
            {qty}
          </span>
          <button type="button" className="h-12 w-12 text-xl font-bold" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Augmenter la quantité">
            +
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-4">
        <button
          type="button"
          className="btn btn-roi"
          onClick={() => {
            add({ productId: product.id, slug: product.slug, name: product.name, sizeLabel: current.label, unitCents: current.price_cents, palette: product.palette, imageUrl: product.imageUrl }, qty);
            setAdded(true);
          }}
        >
          Ajouter au panier
        </button>
        {added && (
          <Link href="/panier" className="btn btn-soleil">
            Voir mon panier
          </Link>
        )}
      </div>
      <p className="mt-3 min-h-6 font-medium text-feuille" role="status">
        {added ? "Ajouté au panier !" : ""}
      </p>
    </div>
  );
}
