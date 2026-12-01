import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/auth";
import { db } from "@/lib/supabase/server";
import { addDays, parisToday } from "@/lib/slots";
import { euros, longDate, slotLabel } from "@/lib/format";
import { ORDER_STATUS_LABEL, REQUEST_STATUS_LABEL, type CustomRequest, type Order } from "@/lib/types";
import { Badge, Card, PageTitle } from "@/components/admin/ui";

export default async function Dashboard() {
  await requireAdmin();
  const today = parisToday();
  const until = addDays(today, 1);

  const [orders, requests, toStudy, newInquiries] = await Promise.all([
    db().from("orders").select("*, order_items(*)").gte("pickup_date", today).lte("pickup_date", until).not("status", "in", "(annulee,retiree)").order("pickup_date").order("pickup_slot"),
    db().from("custom_requests").select("*").gte("pickup_date", today).lte("pickup_date", until).in("status", ["a_payer_sur_place", "payee", "prete"]).order("pickup_date").order("pickup_slot"),
    db().from("custom_requests").select("id", { count: "exact", head: true }).in("status", ["envoyee", "en_etude"]),
    db().from("inquiries").select("id", { count: "exact", head: true }).eq("status", "nouveau"),
  ]);

  type Pickup = { key: string; date: string; slot: string; who: string; what: string; status: string; label: string; href: string; due: string };
  const pickups: Pickup[] = [
    ...((orders.data ?? []) as Order[]).map((o) => ({
      key: o.id,
      date: o.pickup_date,
      slot: o.pickup_slot,
      who: o.customer_name,
      what: o.order_items?.map((i) => `${i.quantity}× ${i.name} (${i.size_label})`).join(", ") ?? "",
      status: o.status,
      label: ORDER_STATUS_LABEL[o.status],
      href: `/admin/commandes#c-${o.number}`,
      due: o.status === "a_payer_sur_place" ? euros(o.total_cents) : "",
    })),
    ...((requests.data ?? []) as CustomRequest[]).map((r) => ({
      key: r.id,
      date: r.pickup_date,
      slot: r.pickup_slot,
      who: r.customer_name,
      what: `${r.composition_type} sur mesure (${r.composition_size})`,
      status: r.status,
      label: REQUEST_STATUS_LABEL[r.status],
      href: `/admin/demandes/${r.id}`,
      due: r.status === "a_payer_sur_place" && r.final_cents ? euros(r.final_cents) : "",
    })),
  ].sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));

  return (
    <>
      <PageTitle>Bonjour Elisabeth ✿</PageTitle>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/admin/demandes?statut=a_traiter" className="rounded-[24px] border-2 border-encre bg-fuchsia p-6 text-white shadow-[4px_4px_0_#1B1A3A]">
          <p className="font-display text-5xl font-black">{toStudy.count ?? 0}</p>
          <p className="font-semibold">composition(s) perso à chiffrer</p>
        </Link>
        <Link href="/admin/messages?statut=nouveau" className="rounded-[24px] border-2 border-encre bg-soleil p-6 shadow-[4px_4px_0_#1B1A3A]">
          <p className="font-display text-5xl font-black">{newInquiries.count ?? 0}</p>
          <p className="font-semibold">nouveau(x) devis ou message(s)</p>
        </Link>
      </div>

      <h2 className="mt-10 mb-4 text-2xl font-black">Retraits aujourd&apos;hui et demain</h2>
      {pickups.length === 0 ? (
        <Card>Aucun retrait prévu.</Card>
      ) : (
        <ul className="grid gap-3">
          {pickups.map((p) => (
            <li key={p.key}>
              <Link href={p.href} className="block rounded-[20px] border-2 border-encre bg-white p-4 hover:bg-rose-light">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold">
                    {p.date === today ? "Aujourd'hui" : longDate(p.date)} · {slotLabel(p.slot)} · {p.who}
                  </p>
                  <Badge status={p.status} label={p.label} />
                </div>
                <p className="mt-1 text-sm text-gris">{p.what}</p>
                {p.due && <p className="mt-1 text-sm font-bold">À encaisser : {p.due}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
