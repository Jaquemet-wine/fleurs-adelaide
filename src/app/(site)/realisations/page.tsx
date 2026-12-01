import type { Metadata } from "next";
import { getGallery, getProducts } from "@/lib/data";
import { ProductVisual } from "@/components/ProductCard";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Réalisations" };

const SHAPES = ["shape-arch", "shape-petal", "rounded-[32px]", "shape-arch-down", "shape-petal-2", "rounded-full"];

export default async function GalleryPage() {
  const gallery = await getGallery();
  const fallback = gallery.length === 0 ? (await getProducts()).slice(0, 8) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-5xl font-black sm:text-6xl">
        Les <span className="text-orange italic">réalisations</span>
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-gris">Mariages, fêtes, bouquets du quotidien : un aperçu de ce qui sort de l&apos;atelier.</p>

      <div className="mt-12 columns-1 gap-6 sm:columns-2 lg:columns-3">
        {gallery.map((g, i) => (
          <figure key={g.id} className="mb-6 break-inside-avoid">
            <div className={`card-pop overflow-hidden ${SHAPES[i % SHAPES.length] === "rounded-full" ? "aspect-square rounded-full" : SHAPES[i % SHAPES.length]}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.image_url} alt={g.caption || "Création florale"} className="h-full w-full object-cover" loading="lazy" />
            </div>
            {g.caption && <figcaption className="mt-3 font-medium">{g.caption}</figcaption>}
          </figure>
        ))}
        {fallback.map((p, i) => (
          <figure key={p.id} className="mb-6 break-inside-avoid">
            <div className={`card-pop overflow-hidden ${i % 3 === 0 ? "aspect-[3/4]" : "aspect-square"} ${SHAPES[i % 5]}`}>
              <ProductVisual product={p} />
            </div>
            <figcaption className="mt-3 font-medium">{p.name}</figcaption>
          </figure>
        ))}
      </div>

      <div className="card-pop mt-16 rounded-[40px] bg-fuchsia p-8 text-white sm:p-12">
        <h2 className="text-3xl font-black">Encore plus de fleurs sur Instagram</h2>
        <p className="mt-2 text-lg opacity-90">Les créations de la semaine, les coulisses de l&apos;atelier et les mariages de la saison.</p>
        <a href={SITE.instagram} className="btn btn-soleil mt-6" target="_blank" rel="noopener noreferrer">
          Voir {SITE.instagramHandle}
        </a>
      </div>
    </div>
  );
}
