"use client";

import { useActionState } from "react";
import { confirmRequestPrice } from "@/app/actions/admin";

export function PriceForm({ id, defaultPrice, defaultNote }: { id: string; defaultPrice: string; defaultNote: string }) {
  const [state, action, pending] = useActionState(confirmRequestPrice.bind(null, id), null);
  return (
    <form action={action} className="mt-4 grid gap-4">
      <label className="field max-w-48">
        Prix définitif (€)
        <input className="input" name="final_price" inputMode="decimal" defaultValue={defaultPrice} required />
      </label>
      <label className="field">
        Petit mot pour la cliente <span className="text-sm font-normal text-gris">(ex. une fleur remplacée)</span>
        <textarea className="input" name="florist_note" defaultValue={defaultNote} maxLength={1500} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-fuchsia" disabled={pending}>
          {pending ? "Envoi…" : "Confirmer et prévenir la cliente"}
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
