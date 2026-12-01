"use client";

import { useActionState } from "react";
import { saveProduct } from "@/app/actions/admin";
import { CATEGORIES, type Product } from "@/lib/types";
import { SWATCHES } from "@/lib/colors";

export function ProductForm({ product }: { product: Product | null }) {
  const [state, action, pending] = useActionState(saveProduct.bind(null, product?.id ?? null), null);
  const sizesText = product ? product.sizes.map((s) => `${s.label} | ${(s.price_cents / 100).toString().replace(".", ",")}`).join("\n") : "Unique | 35";
  const pal = (product?.palette ?? []).map((p) => p.toUpperCase());

  return (
    <form action={action} className="grid gap-5 rounded-[24px] border-2 border-encre bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          Nom
          <input className="input" name="name" defaultValue={product?.name} required />
        </label>
        <label className="field">
          Catégorie
          <select className="input" name="category" defaultValue={product?.category ?? "bouquets"}>
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="field">
        Description
        <textarea className="input" name="description" defaultValue={product?.description} rows={4} />
      </label>
      <label className="field">
        Tailles et prix <span className="text-sm font-normal text-gris">— une ligne par taille : « Nom | prix en € »</span>
        <textarea className="input font-mono" name="sizes" defaultValue={sizesText} rows={4} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          Photo principale {product?.image_url && <span className="text-sm font-normal text-gris">(laisser vide pour garder l&apos;actuelle)</span>}
          <input className="input" type="file" name="image" accept="image/*" />
        </label>
        <label className="field">
          Photos supplémentaires <span className="text-sm font-normal text-gris">(plusieurs possibles)</span>
          <input className="input" type="file" name="gallery" accept="image/*" multiple />
        </label>
      </div>
      {product?.image_url && (
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.image_url} alt="" className="h-24 w-20 rounded-xl border-2 border-encre object-cover" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="remove_image" /> Retirer la photo principale
          </label>
        </div>
      )}
      {product && product.images.length > 0 && (
        <fieldset>
          <legend className="text-sm font-medium">Photos supplémentaires (décocher pour retirer)</legend>
          <input type="hidden" name="images_touched" value="1" />
          <div className="mt-2 flex flex-wrap gap-3">
            {product.images.map((src) => (
              <label key={src} className="flex flex-col items-center gap-1 text-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-20 w-20 rounded-xl border-2 border-encre object-cover" />
                <input type="checkbox" name="keep_images" value={src} defaultChecked /> garder
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="font-medium">Couleurs de l&apos;illustration (utilisées tant qu&apos;il n&apos;y a pas de photo)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SWATCHES.map((s) => (
            <label key={s.hex} className="flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-encre bg-white py-1 pr-3 pl-1 text-sm has-[:checked]:bg-encre has-[:checked]:text-white">
              <input type="checkbox" name="palette" value={s.hex} defaultChecked={pal.includes(s.hex)} className="sr-only" />
              <span className="h-6 w-6 rounded-full border-2 border-encre" style={{ background: s.hex }} aria-hidden="true" />
              {s.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="is_active" defaultChecked={product?.is_active ?? true} className="h-5 w-5" /> Visible sur le site
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="is_featured" defaultChecked={product?.is_featured ?? false} className="h-5 w-5" /> Coup de cœur (page d&apos;accueil)
        </label>
        <label className="flex items-center gap-2">
          Ordre <input className="input w-24" name="sort" type="number" defaultValue={product?.sort ?? 0} />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-roi" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
        {state && (
          <p className={`font-medium ${state.ok ? "text-feuille" : "text-fuchsia"}`} role="status">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
