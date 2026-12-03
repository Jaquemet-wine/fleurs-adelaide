import Link from "next/link";
import type { Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { euros } from "@/lib/format";
import { FlowerArt } from "./FlowerArt";

const SHAPES = ["rounded-t-[999px] rounded-b-[28px]", "rounded-[28px]", "rounded-[28px] rounded-tr-[140px]", "rounded-[28px]"];

export function ProductVisual({ product, className = "" }: { product: Product; className?: string }) {
  if (product.image_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={product.image_url} alt={product.name} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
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
      <div className={`photo-frame relative aspect-[4/5] overflow-hidden bg-roi-light ${SHAPES[index % SHAPES.length]}`}>
        <ProductVisual product={product} className="transition duration-700 group-hover:scale-105" />
        <span className="absolute right-4 bottom-4 rounded-full bg-white px-3.5 py-1.5 text-sm font-extrabold text-encre shadow-lg">
          {product.sizes.length > 1 ? "dès " : ""}
          {euros(from)}
        </span>
      </div>
      <div className="mt-4">
        {cat && (
          <p className="eyebrow" style={{ color: cat.color }}>
            {cat.label}
          </p>
        )}
        <h3 className="mt-1 text-3xl transition group-hover:text-roi">{product.name}</h3>
      </div>
    </Link>
  );
}
