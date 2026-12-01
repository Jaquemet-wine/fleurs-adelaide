import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/auth";
import { getProducts } from "@/lib/data";
import { CATEGORIES } from "@/lib/types";
import { euros } from "@/lib/format";
import { PageTitle } from "@/components/admin/ui";
import { ProductVisual } from "@/components/ProductCard";

export const metadata = { title: "Produits" };

export default async function ProductsAdmin() {
  await requireAdmin();
  const products = await getProducts({ includeInactive: true });
  return (
    <>
      <PageTitle
        action={
          <Link href="/admin/produits/nouveau" className="btn btn-roi btn-sm">
            + Nouveau produit
          </Link>
        }
      >
        Produits de la boutique
      </PageTitle>
      {CATEGORIES.map((c) => {
        const list = products.filter((p) => p.category === c.key);
        if (!list.length) return null;
        return (
          <section key={c.key} className="mb-8">
            <h2 className="mb-3 text-xl font-black">{c.label}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {list.map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/produits/${p.id}`} className="flex items-center gap-4 rounded-[20px] border-2 border-encre bg-white p-3 hover:bg-rose-light">
                    <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-encre">
                      <ProductVisual product={p} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold">
                        {p.name} {!p.is_active && <span className="text-sm font-normal text-fuchsia">(masqué)</span>}
                        {p.is_featured && <span className="text-sm font-normal text-roi"> · coup de cœur</span>}
                      </p>
                      <p className="text-sm text-gris">{p.sizes.map((s) => `${s.label} ${euros(s.price_cents)}`).join(" · ")}</p>
                      {!p.image_url && <p className="text-xs text-orange">Pas encore de photo</p>}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
