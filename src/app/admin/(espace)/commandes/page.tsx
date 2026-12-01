import { requireAdmin } from "@/lib/supabase/auth";
import { db } from "@/lib/supabase/server";
import { parisToday } from "@/lib/slots";
import { dateTime, euros, longDate, slotLabel } from "@/lib/format";
import { ORDER_STATUS_LABEL, type Order, type OrderStatus } from "@/lib/types";
import { setOrderStatus } from "@/app/actions/admin";
import { Badge, Filters, PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Commandes" };

export default async function OrdersAdmin({ searchParams }: { searchParams: Promise<{ statut?: string; passees?: string }> }) {
  await requireAdmin();
  const { statut, passees } = await searchParams;
  let q = db().from("orders").select("*, order_items(*)").order("pickup_date", { ascending: !passees }).order("pickup_slot").limit(200);
  if (statut && statut in ORDER_STATUS_LABEL) q = q.eq("status", statut);
  if (!passees) q = q.gte("pickup_date", parisToday());
  else q = q.lt("pickup_date", parisToday());
  const { data } = await q;
  const orders = (data ?? []) as Order[];

  return (
    <>
      <PageTitle
        action={
          <a href={passees ? "/admin/commandes" : "/admin/commandes?passees=1"} className="btn btn-ghost btn-sm">
            {passees ? "Retraits à venir" : "Retraits passés"}
          </a>
        }
      >
        Commandes {passees ? "passées" : "à venir"}
      </PageTitle>
      {!passees && <Filters base="/admin/commandes" current={statut} options={Object.entries(ORDER_STATUS_LABEL).map(([value, label]) => ({ value, label }))} />}
      {orders.length === 0 && <p>Aucune commande.</p>}
      <ul className="grid gap-4">
        {orders.map((o) => (
          <li key={o.id} id={`c-${o.number}`} className="rounded-[24px] border-2 border-encre bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-xl font-bold">
                  n°{o.number} · {o.customer_name}
                </p>
                <p className="text-sm text-gris">
                  Retrait {longDate(o.pickup_date)}, {slotLabel(o.pickup_slot)} · passée le {dateTime(o.created_at)}
                </p>
              </div>
              <Badge status={o.status} label={ORDER_STATUS_LABEL[o.status]} />
            </div>
            <ul className="mt-3 text-sm">
              {o.order_items?.map((i) => (
                <li key={i.id}>
                  {i.quantity} × {i.name} ({i.size_label}) · {euros(i.unit_cents * i.quantity)}
                </li>
              ))}
            </ul>
            <p className="mt-2 font-bold">
              Total {euros(o.total_cents)} · {o.payment_method === "carte" ? "carte" : "espèces"}
            </p>
            <p className="mt-1 text-sm">
              <a className="underline" href={`mailto:${o.customer_email}`}>{o.customer_email}</a>
              {o.customer_phone && (
                <>
                  {" · "}
                  <a className="underline" href={`tel:${o.customer_phone}`}>{o.customer_phone}</a>
                </>
              )}
            </p>
            {o.card_message && <p className="mt-2 rounded-xl bg-rose-light p-3 text-sm">Carte : « {o.card_message} »</p>}
            {o.note && <p className="mt-2 rounded-xl bg-soleil-light p-3 text-sm">Note : {o.note}</p>}
            <form action={setOrderStatus.bind(null, o.id)} className="mt-4 flex flex-wrap items-center gap-3">
              <label className="sr-only" htmlFor={`st-${o.id}`}>Statut</label>
              <select id={`st-${o.id}`} name="status" defaultValue={o.status} className="input max-w-64">
                {(Object.keys(ORDER_STATUS_LABEL) as OrderStatus[]).map((s) => (
                  <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="notify" defaultChecked /> Prévenir la cliente si « prête »
              </label>
              <button className="btn btn-roi btn-sm">Mettre à jour</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
