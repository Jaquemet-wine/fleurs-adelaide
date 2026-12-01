import { requireAdmin } from "@/lib/supabase/auth";
import { getCompositionTypes, getSettings } from "@/lib/data";
import type { CompositionType } from "@/lib/types";
import { range } from "@/lib/format";
import { saveCompositionType, savePremiumPrice } from "@/app/actions/admin";
import { Card, PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Prix du configurateur" };

const fmt = (c: number) => String(c / 100).replace(".", ",");

function TypeFields({ t }: { t?: CompositionType }) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="field">
          Nom
          <input className="input" name="name" defaultValue={t?.name} required />
        </label>
        <label className="field sm:col-span-2">
          Description courte
          <input className="input" name="description" defaultValue={t?.description} />
        </label>
      </div>
      <label className="field">
        Tailles et fourchettes <span className="text-sm font-normal text-gris">— une ligne par taille : « Nom | prix mini | prix maxi »</span>
        <textarea className="input font-mono" name="sizes" rows={3} defaultValue={t ? t.sizes.map((s) => `${s.label} | ${fmt(s.min_cents)} | ${fmt(s.max_cents)}`).join("\n") : "Petit | 30 | 40\nMoyen | 45 | 60"} />
      </label>
      <div className="flex flex-wrap items-center gap-5">
        <label className="field">
          Fleurs possibles
          <select className="input" name="nature" defaultValue={t?.nature ?? "les_deux"}>
            <option value="les_deux">Fraîches ou séchées</option>
            <option value="fraiche">Fraîches uniquement</option>
            <option value="sechee">Séchées uniquement</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="is_active" defaultChecked={t?.is_active ?? true} className="h-5 w-5" /> Proposé sur le site
        </label>
      </div>
    </>
  );
}

export default async function CompositionsAdmin() {
  await requireAdmin();
  const [types, settings] = await Promise.all([getCompositionTypes({ includeInactive: true }), getSettings()]);

  return (
    <>
      <PageTitle>Prix du configurateur</PageTitle>
      <p className="mb-6 max-w-3xl text-gris">
        La fourchette affichée au client = fourchette du type et de la taille choisis + un supplément par fleur premium + le prix des finitions. Vous
        confirmez ensuite le prix exact de chaque demande.
      </p>

      <Card className="mb-8 bg-soleil-light">
        <form action={savePremiumPrice} className="flex flex-wrap items-end gap-4">
          <label className="field">
            Supplément par fleur premium (€)
            <input className="input w-32" name="premium" inputMode="decimal" defaultValue={fmt(settings.premium_flower_cents)} />
          </label>
          <button className="btn btn-roi btn-sm">Enregistrer</button>
        </form>
      </Card>

      <ul className="grid gap-4">
        {types.map((t) => (
          <li key={t.id}>
            <Card className={t.is_active ? "" : "bg-gray-100"}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-display text-xl font-bold">
                  {t.name} {!t.is_active && <span className="text-sm font-normal text-fuchsia">(masqué)</span>}
                </p>
                <p className="text-sm text-gris">{t.sizes.map((s) => `${s.label} : ${range(s.min_cents, s.max_cents)}`).join(" · ")}</p>
              </div>
              <details className="mt-2">
                <summary className="cursor-pointer text-sm font-medium underline">Modifier</summary>
                <form action={saveCompositionType.bind(null, t.id)} className="mt-3 grid gap-4">
                  <TypeFields t={t} />
                  <div>
                    <button className="btn btn-roi btn-sm">Enregistrer</button>
                  </div>
                </form>
              </details>
            </Card>
          </li>
        ))}
      </ul>

      <details className="mt-6 rounded-[24px] border-2 border-dashed border-encre bg-creme p-5">
        <summary className="cursor-pointer font-bold">+ Ajouter un type de composition</summary>
        <form action={saveCompositionType.bind(null, null)} className="mt-4 grid gap-4">
          <TypeFields />
          <div>
            <button className="btn btn-roi btn-sm">Ajouter</button>
          </div>
        </form>
      </details>
    </>
  );
}
