import Link from "next/link";
import type { Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { euros } from "@/lib/format";
import { FlowerArt } from "./FlowerArt";

const SHAPES = ["shape-arch", "shape-petal", "shape-arch-down", "shape-petal-2"];

export function ProductVisual({ product, className = "" }: { product: Product; className?: string }) {
  if (product.image_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.image_url} alt={product.name} className={`h-full w-full object-cover ${className}`} />;
  }
  return (
    <FlowerArt
      seed={product.slug}
      palette={product.palette}
      variant={product.category === "sechees" ? "seche" : "bouquet"}
      className={`h-full w-full ${className}`}
      title={`Illustration : ${product.name}`}
    />
  );
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const from = Math.min(...product.sizes.map((s) => s.price_cents));
  const cat = CATEGORIES.find((c) => c.key === product.category);
  return (
    <Link href={`/boutique/${product.slug}`} className="group block">
      <div className={`card-pop aspect-[4/5] overflow-hidden bg-white transition group-hover:-translate-y-1 group-hover:rotate-1 ${SHAPES[index % SHAPES.length]}`}>
        <ProductVisual product={product} className="transition duration-500 group-hover:scale-105" />
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          {cat && (
            <p className="text-xs font-bold tracking-widest uppercase" style={{ color: cat.color === "#FF7A1A" ? "#B54A00" : cat.color }}>
              {cat.label}
            </p>
          )}
          <h3 className="font-display text-xl font-bold leading-tight">{product.name}</h3>
        </div>
        <p className="shrink-0 rounded-full bg-soleil px-3 py-1 text-sm font-bold">
          {product.sizes.length > 1 ? "dès " : ""}
          {euros(from)}
        </p>
      </div>
    </Link>
  );
}
