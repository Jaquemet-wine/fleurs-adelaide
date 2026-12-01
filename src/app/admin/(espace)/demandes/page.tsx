import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/auth";
import { db } from "@/lib/supabase/server";
import { dateTime, longDate, range, slotLabel, euros } from "@/lib/format";
import { REQUEST_STATUS_LABEL, type CustomRequest } from "@/lib/types";
import { Badge, Filters, PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Compositions perso" };

export default async function RequestsAdmin({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  await requireAdmin();
  const { statut } = await searchParams;
  let q = db().from("custom_requests").select("*").order("created_at", { ascending: false }).limit(200);
  if (statut === "a_traiter") q = q.in("status", ["envoyee", "en_etude"]);
  else if (statut && statut in REQUEST_STATUS_LABEL) q = q.eq("status", statut);
  const { data } = await q;
  const list = (data ?? []) as CustomRequest[];

  return (
    <>
      <PageTitle>Compositions personnalisées</PageTitle>
      <Filters
        base="/admin/demandes"
        current={statut}
        options={[{ value: "a_traiter", label: "À chiffrer" }, ...Object.entries(REQUEST_STATUS_LABEL).filter(([k]) => !["envoyee", "en_etude"].includes(k)).map(([value, label]) => ({ value, label: label.split(",")[0] }))]}
      />
      {list.length === 0 && <p>Aucune demande.</p>}
      <ul className="grid gap-3">
        {list.map((r) => (
          <li key={r.id}>
            <Link href={`/admin/demandes/${r.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border-2 border-encre bg-white p-4 hover:bg-rose-light">
              <div>
                <p className="font-bold">
                  n°{r.number} · {r.customer_name} · {r.composition_type} ({r.composition_size})
                </p>
                <p className="text-sm text-gris">
                  Reçue le {dateTime(r.created_at)} · retrait {longDate(r.pickup_date)}, {slotLabel(r.pickup_slot)} · {r.final_cents ? euros(r.final_cents) : range(r.min_cents, r.max_cents)}
                </p>
              </div>
              <Badge status={r.status} label={REQUEST_STATUS_LABEL[r.status].split(",")[0]} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
