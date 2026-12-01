import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProduct, getSettings } from "@/lib/data";
import { CATEGORIES } from "@/lib/types";
import { ProductVisual } from "@/components/ProductCard";
import { AddToCart } from "@/components/cart/AddToCart";
import { Bloom } from "@/components/Deco";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  return p ? { title: p.name, description: p.description } : { title: "Produit introuvable" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProduct(slug), getSettings()]);
  if (!product) notFound();
  const cat = CATEGORIES.find((c) => c.key === product.category);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav aria-label="Fil d'Ariane" className="text-sm text-gris">
        <Link href="/boutique" className="underline underline-offset-2">Boutique</Link>
        {cat && (
          <>
            {" / "}
            <Link href={`/boutique?categorie=${cat.key}`} className="underline underline-offset-2">{cat.label}</Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-12 lg:grid-cols-2">
        <div className="relative">
          <div className="card-pop shape-arch aspect-[4/5] overflow-hidden bg-white">
            <ProductVisual product={product} />
          </div>
          {product.images.length > 0 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {product.images.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" className="aspect-square rounded-2xl border-2 border-encre object-cover" />
              ))}
            </div>
          )}
          <Bloom className="spin-slow absolute -right-6 -bottom-6 h-24 w-24" color={product.palette[0] ?? "#E0218A"} center="#FFC21A" />
        </div>

        <div>
          <h1 className="text-4xl font-black sm:text-5xl">{product.name}</h1>
          <p className="mt-5 text-lg leading-relaxed text-gris">{product.description}</p>

          <AddToCart
            product={{ id: product.id, slug: product.slug, name: product.name, palette: product.palette, imageUrl: product.image_url }}
            sizes={product.sizes}
          />

          <div className="mt-10 grid gap-4 rounded-[28px] border-2 border-encre bg-white p-6">
            <p>
              <strong>Retrait à l&apos;atelier</strong> à partir de {settings.lead_days_shop <= 1 ? "demain" : `J+${settings.lead_days_shop}`}, sur le créneau de votre choix.
            </p>
            <p>
              <strong>Paiement</strong> en ligne par carte, ou en espèces au retrait.
            </p>
            <p className="text-sm text-gris">Les fleurs fraîches varient selon les arrivages : la composition peut légèrement différer de la photo, dans le même esprit.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
