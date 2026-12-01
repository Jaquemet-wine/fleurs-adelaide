import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/auth";
import { db } from "@/lib/supabase/server";
import { baseUrl } from "@/lib/site";
import { dateTime, euros, longDate, range, slotLabel } from "@/lib/format";
import { hexOf } from "@/lib/colors";
import { REQUEST_STATUS_LABEL, type CustomRequest, type RequestStatus } from "@/lib/types";
import { setRequestStatus } from "@/app/actions/admin";
import { Badge, Card, PageTitle } from "@/components/admin/ui";
import { FlowerArt } from "@/components/FlowerArt";
import { PriceForm } from "./PriceForm";

export const metadata = { title: "Composition perso" };

export default async function RequestAdmin({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data } = await db().from("custom_requests").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const r = data as CustomRequest;
  const canPrice = ["envoyee", "en_etude", "prix_confirme"].includes(r.status);

  return (
    <>
      <Link href="/admin/demandes" className="text-sm underline">← Toutes les demandes</Link>
      <PageTitle action={<Badge status={r.status} label={REQUEST_STATUS_LABEL[r.status]} />}>
        n°{r.number} · {r.customer_name}
      </PageTitle>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="grid gap-6">
          <Card>
            <dl className="grid gap-2">
              {[
                ["Reçue le", dateTime(r.created_at)],
                ["Occasion", [r.occasion, r.recipient].filter(Boolean).join(" · ")],
                ["Composition", `${r.composition_type} · ${r.composition_size} · ${{ fraiche: "fraîches", sechee: "séchées", mix: "mélange" }[r.nature] ?? r.nature}`],
                ["Couleurs", r.colors.join(", ")],
                ["Fleurs", r.flowers.join(", ")],
                ["Feuillage", r.foliage.join(", ") || "Au choix de la fleuriste"],
                ["Finitions", r.objects.join(", ")],
                ["Carte", r.card_wanted ? `« ${r.card_message} »` : "Non"],
                ["Précisions", r.wishes],
                ["Fourchette affichée", range(r.min_cents, r.max_cents)],
                ["Retrait", `${longDate(r.pickup_date)}, ${slotLabel(r.pickup_slot)}`],
                ["Contact", `${r.customer_email}${r.customer_phone ? ` · ${r.customer_phone}` : ""}`],
                ["Paiement", r.payment_method ? (r.payment_method === "carte" ? "Carte (en ligne)" : "Espèces au retrait") : "—"],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="grid gap-1 border-b border-encre/10 pb-2 sm:grid-cols-[170px_1fr]">
                    <dt className="text-gris">{k}</dt>
                    <dd className="font-medium whitespace-pre-line">{v}</dd>
                  </div>
                ))}
            </dl>
            <p className="mt-4 text-sm">
              Lien de suivi de la cliente :{" "}
              <a className="break-all underline" href={`${baseUrl()}/demande/${r.token}`} target="_blank">
                {baseUrl()}/demande/{r.token}
              </a>
            </p>
          </Card>

          {canPrice ? (
            <Card className="bg-soleil-light">
              <h2 className="text-xl font-black">{r.status === "prix_confirme" ? "Modifier le prix confirmé" : "Confirmer le prix"}</h2>
              <p className="mt-1 text-sm text-gris">
                La cliente reçoit un e-mail avec le prix et un lien pour valider (paiement en ligne ou espèces au retrait).
              </p>
              <PriceForm id={r.id} defaultPrice={r.final_cents ? String(r.final_cents / 100) : String(Math.round((r.min_cents + r.max_cents) / 200))} defaultNote={r.florist_note} />
            </Card>
          ) : (
            r.final_cents && (
              <Card>
                <p>
                  Prix confirmé : <strong>{euros(r.final_cents)}</strong>
                </p>
                {r.florist_note && <p className="mt-2 text-sm whitespace-pre-line">« {r.florist_note} »</p>}
              </Card>
            )
          )}

          <Card>
            <h2 className="text-xl font-black">Changer le statut</h2>
            <form action={setRequestStatus.bind(null, r.id)} className="mt-3 flex flex-wrap items-center gap-3">
              <select name="status" defaultValue={r.status} className="input max-w-72" aria-label="Statut">
                {(Object.keys(REQUEST_STATUS_LABEL) as RequestStatus[]).map((s) => (
                  <option key={s} value={s}>{REQUEST_STATUS_LABEL[s]}</option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="notify" defaultChecked /> Prévenir la cliente si « prête »
              </label>
              <button className="btn btn-roi btn-sm">Mettre à jour</button>
            </form>
          </Card>
        </div>

        <div className="shape-arch aspect-[3/4] overflow-hidden border-2 border-encre">
          {r.visual_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={r.visual_url} alt="Visuel généré par la cliente" className="h-full w-full object-cover" />
          ) : (
            <FlowerArt seed={r.token} palette={r.colors.map((c) => hexOf(c)!).filter(Boolean)} className="h-full w-full" />
          )}
        </div>
      </div>
    </>
  );
}
