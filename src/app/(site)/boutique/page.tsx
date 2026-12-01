import Link from "next/link";
import type { Metadata } from "next";
import { getProducts } from "@/lib/data";
import { CATEGORIES, type Category } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";
import { Sparkle } from "@/components/Deco";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Boutique" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ categorie?: string }> }) {
  const { categorie } = await searchParams;
  const active = CATEGORIES.find((c) => c.key === categorie)?.key as Category | undefined;
  const products = await getProducts();
  const list = active ? products.filter((p) => p.category === active) : products;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="relative">
        <Sparkle className="sway absolute -top-2 right-4 h-12 w-12" color="#FF7A1A" />
        <h1 className="text-5xl font-black sm:text-6xl">
          La <span className="text-roi italic">boutique</span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-gris">
          Des créations prêtes à commander. Choisissez la taille, votre jour de retrait, et payez en ligne ou en espèces à l&apos;atelier.
        </p>
      </div>

      <nav aria-label="Catégories" className="mt-8 flex flex-wrap gap-3">
        <Link href="/boutique" className="chip" aria-current={!active ? "page" : undefined} style={!active ? { background: "#1B1A3A", color: "#fff" } : undefined}>
          Tout
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.key}
            href={`/boutique?categorie=${c.key}`}
            className="chip"
            aria-current={active === c.key ? "page" : undefined}
            style={active === c.key ? { background: c.color, color: c.key === "sechees" ? "#1B1A3A" : "#fff" } : undefined}
          >
            <span className="h-3 w-3 rounded-full border border-encre" style={{ background: c.color }} aria-hidden="true" />
            {c.label}
          </Link>
        ))}
      </nav>

      {list.length === 0 ? (
        <p className="mt-16 text-lg">Rien dans cette catégorie pour le moment. Revenez bientôt !</p>
      ) : (
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}

      <div className="card-pop mt-20 flex flex-wrap items-center justify-between gap-6 rounded-[40px] bg-roi p-8 text-white sm:p-12">
        <div>
          <h2 className="text-3xl font-black">Vous ne trouvez pas votre bonheur ?</h2>
          <p className="mt-2 text-lg opacity-90">Composez votre propre bouquet, fleur par fleur.</p>
        </div>
        <Link href="/creer" className="btn btn-soleil">
          Créer mon bouquet
        </Link>
      </div>
    </div>
  );
}
