import { requireAdmin } from "@/lib/supabase/auth";
import { getCatalog } from "@/lib/data";
import type { CatalogItem } from "@/lib/types";
import { euros } from "@/lib/format";
import { deleteCatalogItem, saveCatalogItem, toggleCatalogAvailability } from "@/app/actions/admin";
import { PageTitle } from "@/components/admin/ui";
import { SwatchPicker } from "@/components/admin/SwatchPicker";
import { Bloom } from "@/components/Deco";

export const metadata = { title: "Fleurs & options" };

const KINDS: { key: CatalogItem["kind"]; label: string }[] = [
  { key: "fleur", label: "Fleurs" },
  { key: "feuillage", label: "Feuillages" },
  { key: "objet", label: "Finitions & objets" },
];

function ItemFields({ item, kind }: { item?: CatalogItem; kind: CatalogItem["kind"] }) {
  return (
    <>
      <input type="hidden" name="kind" value={kind} />
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="field sm:col-span-2">
          Nom
          <input className="input" name="name" defaultValue={item?.name} required />
        </label>
        <label className="field">
          Fraîche / séchée
          <select className="input" name="nature" defaultValue={item?.nature ?? "les_deux"}>
            <option value="fraiche">Fraîche</option>
            <option value="sechee">Séchée</option>
            <option value="les_deux">Les deux</option>
          </select>
        </label>
      </div>
      {kind !== "objet" && <SwatchPicker name="colors" selected={item?.colors ?? []} legend="Couleurs disponibles" />}
      <div className="flex flex-wrap items-end gap-5">
        {kind === "fleur" && (
          <label className="flex items-center gap-2">
            <input type="checkbox" name="is_premium" defaultChecked={item?.is_premium} className="h-5 w-5" /> Fleur premium (supplément)
          </label>
        )}
        {kind === "objet" && (
          <label className="field">
            Supplément (€)
            <input className="input w-28" name="extra" inputMode="decimal" defaultValue={item ? String(item.extra_cents / 100) : "0"} />
          </label>
        )}
        <label className="flex items-center gap-2">
          <input type="checkbox" name="is_available" defaultChecked={item?.is_available ?? true} className="h-5 w-5" /> Disponible en ce moment
        </label>
        <label className="field">
          Photo <span className="text-sm font-normal text-gris">(facultatif)</span>
          <input className="input" type="file" name="image" accept="image/*" />
        </label>
      </div>
    </>
  );
}

export default async function CatalogAdmin() {
  await requireAdmin();
  const items = await getCatalog({ includeUnavailable: true });

  return (
    <>
      <PageTitle>Fleurs, feuillages & finitions</PageTitle>
      <p className="mb-8 max-w-3xl text-gris">
        Ce qui est proposé dans le configurateur « Créer mon bouquet ». Décochez « disponible » pour les fleurs hors saison : elles disparaissent du site
        sans être supprimées.
      </p>
      {KINDS.map((k) => {
        const list = items.filter((i) => i.kind === k.key);
        return (
          <section key={k.key} className="mb-10">
            <h2 className="mb-3 text-2xl font-black">{k.label}</h2>
            <ul className="grid gap-2">
              {list.map((it) => (
                <li key={it.id} className={`rounded-[18px] border-2 border-encre p-3 ${it.is_available ? "bg-white" : "bg-gray-100"}`}>
                  <div className="flex flex-wrap items-center gap-3">
                    {it.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={it.image_url} alt="" className="h-10 w-10 rounded-full border-2 border-encre object-cover" />
                    ) : (
                      <Bloom className="h-10 w-10" color={it.colors[0] ?? "#FFC21A"} center={it.colors[1] ?? "#FFF8EE"} />
                    )}
                    <p className="min-w-40 flex-1 font-bold">
                      {it.name}
                      {it.is_premium && <span className="ml-2 rounded-full bg-fuchsia px-2 py-0.5 text-xs text-white">premium</span>}
                      {it.extra_cents > 0 && <span className="ml-2 text-sm font-normal">+{euros(it.extra_cents)}</span>}
                      <span className="ml-2 text-sm font-normal text-gris">{{ fraiche: "fraîche", sechee: "séchée", les_deux: "fraîche & séchée" }[it.nature]}</span>
                    </p>
                    <form action={toggleCatalogAvailability.bind(null, it.id, !it.is_available)}>
                      <button className={`btn btn-sm ${it.is_available ? "btn-ghost" : "btn-roi"}`}>{it.is_available ? "Marquer indisponible" : "Remettre disponible"}</button>
                    </form>
                  </div>
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm font-medium underline">Modifier</summary>
                    <form action={saveCatalogItem.bind(null, it.id)} className="mt-3 grid gap-4">
                      <ItemFields item={it} kind={k.key} />
                      <div className="flex flex-wrap gap-3">
                        <button className="btn btn-roi btn-sm">Enregistrer</button>
                      </div>
                    </form>
                    <form action={deleteCatalogItem.bind(null, it.id)} className="mt-3">
                      <button className="text-sm font-medium text-fuchsia underline">Supprimer définitivement</button>
                    </form>
                  </details>
                </li>
              ))}
            </ul>
            <details className="mt-3 rounded-[18px] border-2 border-dashed border-encre bg-creme p-4">
              <summary className="cursor-pointer font-bold">+ Ajouter ({k.label.toLowerCase()})</summary>
              <form action={saveCatalogItem.bind(null, null)} className="mt-3 grid gap-4">
                <ItemFields kind={k.key} />
                <div>
                  <button className="btn btn-roi btn-sm">Ajouter</button>
                </div>
              </form>
            </details>
          </section>
        );
      })}
    </>
  );
}
