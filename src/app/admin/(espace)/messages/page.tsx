import { requireAdmin } from "@/lib/supabase/auth";
import { db } from "@/lib/supabase/server";
import { dateTime, longDate } from "@/lib/format";
import type { Inquiry } from "@/lib/types";
import { setInquiryStatus } from "@/app/actions/admin";
import { Badge, Filters, PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Devis & messages" };

const LABELS: Record<Inquiry["status"], string> = { nouveau: "Nouveau", en_cours: "En cours", traite: "Traité", archive: "Archivé" };

export default async function MessagesAdmin({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  await requireAdmin();
  const { statut } = await searchParams;
  let q = db().from("inquiries").select("*").order("created_at", { ascending: false }).limit(200);
  if (statut && statut in LABELS) q = q.eq("status", statut);
  else q = q.neq("status", "archive");
  const { data } = await q;
  const list = (data ?? []) as Inquiry[];

  return (
    <>
      <PageTitle>Devis & messages</PageTitle>
      <Filters base="/admin/messages" current={statut} options={Object.entries(LABELS).map(([value, label]) => ({ value, label }))} />
      {list.length === 0 && <p>Rien pour le moment.</p>}
      <ul className="grid gap-4">
        {list.map((m) => (
          <li key={m.id} className="rounded-[24px] border-2 border-encre bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-xl font-bold">
                  {m.kind === "devis" ? `Devis · ${m.event_type || "événement"}` : "Message"} · {m.name}
                </p>
                <p className="text-sm text-gris">Reçu le {dateTime(m.created_at)}</p>
              </div>
              <Badge status={m.status} label={LABELS[m.status]} />
            </div>
            {m.kind === "devis" && (
              <p className="mt-3 text-sm">
                {m.event_date && <>Le {longDate(m.event_date)} · </>}
                {m.location && <>{m.location} · </>}
                {m.guests && <>{m.guests} invités · </>}
                Budget : {m.budget || "non précisé"}
                {m.services.length > 0 && <><br />Prestations : {m.services.join(", ")}</>}
              </p>
            )}
            {m.message && <p className="mt-3 rounded-xl bg-creme p-3 whitespace-pre-line">{m.message}</p>}
            <p className="mt-3 text-sm">
              <a className="font-bold underline" href={`mailto:${m.email}?subject=${encodeURIComponent(m.kind === "devis" ? "Votre demande de devis – Fleurs d'Adélaïde" : "Fleurs d'Adélaïde")}`}>
                Répondre à {m.email}
              </a>
              {m.phone && (
                <>
                  {" · "}
                  <a className="underline" href={`tel:${m.phone}`}>{m.phone}</a>
                </>
              )}
            </p>
            <form action={setInquiryStatus.bind(null, m.id)} className="mt-3 flex flex-wrap gap-2">
              {(Object.keys(LABELS) as Inquiry["status"][])
                .filter((s) => s !== m.status)
                .map((s) => (
                  <button key={s} name="status" value={s} className="btn btn-ghost btn-sm">
                    Marquer « {LABELS[s]} »
                  </button>
                ))}
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
