import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db, isDbConfigured } from "@/lib/supabase/server";
import { getSettings } from "@/lib/data";
import { syncFromSessionId } from "@/lib/payments";
import { isStripeConfigured } from "@/lib/stripe";
import { REQUEST_STATUS_LABEL, type CustomRequest } from "@/lib/types";
import { euros, longDate, range, slotLabel } from "@/lib/format";
import { hexOf } from "@/lib/colors";
import { payRequestCash, payRequestOnline } from "@/app/actions/payment";
import { StatusSteps } from "@/components/StatusSteps";
import { FlowerArt } from "@/components/FlowerArt";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ma composition", robots: { index: false } };

export default async function RequestPage({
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

  const [{ data }, settings] = await Promise.all([db().from("custom_requests").select("*").eq("token", token).maybeSingle(), getSettings()]);
  if (!data) notFound();
  const r = data as CustomRequest;
  const step = { envoyee: 0, en_etude: 0, prix_confirme: 1, a_payer_sur_place: 2, payee: 2, prete: 3, retiree: 4, annulee: 0 }[r.status];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="card-pop rounded-[40px] bg-white p-8 sm:p-12">
        <p className="font-bold tracking-widest text-fuchsia uppercase">Composition n°{r.number}</p>
        <h1 className="mt-2 text-4xl font-black">{sp.nouvelle ? "Demande envoyée, merci !" : `Bonjour ${r.customer_name.split(" ")[0]} !`}</h1>
        <p className="mt-3 text-lg">
          Statut : <strong>{REQUEST_STATUS_LABEL[r.status]}</strong>
        </p>
        {r.status !== "annulee" && <StatusSteps steps={["Demande", "Prix confirmé", "Validée", "Prête", "Retirée"]} current={step} />}

        {(r.status === "envoyee" || r.status === "en_etude") && (
          <p className="mt-6 rounded-2xl bg-soleil-light p-5">
            Elisabeth étudie votre composition et vous confirme le prix définitif par e-mail. Vous pourrez alors payer en ligne ou en espèces au retrait.
            Rien n&apos;est débité pour l&apos;instant.
          </p>
        )}

        {r.status === "prix_confirme" && r.final_cents && (
          <div className="mt-8 rounded-[28px] border-2 border-encre bg-soleil p-6">
            <p className="text-sm font-bold tracking-widest uppercase">Prix confirmé par Elisabeth</p>
            <p className="font-display text-5xl font-black">{euros(r.final_cents)}</p>
            {r.florist_note && <p className="mt-3 rounded-2xl bg-white p-4 whitespace-pre-line">« {r.florist_note} »</p>}
            {sp.paiement === "annule" && <p className="mt-3 font-medium">Le paiement a été interrompu, vous pouvez réessayer.</p>}
            <div className="mt-5 flex flex-wrap gap-3">
              {isStripeConfigured() && (
                <form action={payRequestOnline.bind(null, token)}>
                  <button className="btn btn-roi">Valider et payer en ligne</button>
                </form>
              )}
              <form action={payRequestCash.bind(null, token)}>
                <button className="btn btn-ghost bg-white">Valider, je paie en espèces au retrait</button>
              </form>
            </div>
            <p className="mt-4 text-sm">
              Le prix ne vous convient pas ? Répondez simplement à l&apos;e-mail ou <Link href="/contact" className="font-bold underline">écrivez à Elisabeth</Link>.
            </p>
          </div>
        )}

        {r.status === "a_payer_sur_place" && r.final_cents && (
          <p className="mt-6 rounded-2xl bg-soleil p-4 font-bold">À régler en espèces au retrait : {euros(r.final_cents)}</p>
        )}

        <div className="mt-8 grid gap-8 md:grid-cols-[240px_1fr]">
          <div className="shape-arch aspect-[3/4] overflow-hidden border-2 border-encre">
            {r.visual_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.visual_url} alt="Visuel d'inspiration de votre composition" className="h-full w-full object-cover" />
            ) : (
              <FlowerArt seed={r.token} palette={r.colors.map((c) => hexOf(c)!).filter(Boolean)} className="h-full w-full" />
            )}
          </div>
          <dl className="grid content-start gap-3">
            {[
              ["Occasion", [r.occasion, r.recipient].filter(Boolean).join(" · ")],
              ["Composition", `${r.composition_type} · ${r.composition_size}`],
              ["Couleurs", r.colors.join(", ")],
              ["Fleurs", r.flowers.join(", ")],
              ["Feuillage", r.foliage.join(", ")],
              ["Finitions", r.objects.join(", ")],
              ["Carte", r.card_wanted ? `« ${r.card_message} »` : ""],
              ["Précisions", r.wishes],
              ["Fourchette indicative", range(r.min_cents, r.max_cents)],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="grid gap-0.5 border-b border-encre/10 pb-2 sm:grid-cols-[160px_1fr]">
                  <dt className="text-gris">{k}</dt>
                  <dd className="font-medium whitespace-pre-line">{v}</dd>
                </div>
              ))}
          </dl>
        </div>

        <div className="mt-8 rounded-[28px] bg-roi p-6 text-white">
          <p className="text-sm font-bold tracking-widest uppercase opacity-80">Retrait à l&apos;atelier</p>
          <p className="font-display text-2xl font-bold">
            {longDate(r.pickup_date)}, {slotLabel(r.pickup_slot)}
          </p>
          <p>{settings.pickup_address}</p>
        </div>
        <p className="mt-6 text-sm text-gris">Gardez ce lien pour suivre votre demande. Il vous a aussi été envoyé par e-mail.</p>
      </div>
    </div>
  );
}
