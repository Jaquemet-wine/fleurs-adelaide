import Link from "next/link";
import type { Metadata } from "next";
import { getProducts } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { FlowerArt } from "@/components/FlowerArt";
import { Bloom, Sparkle } from "@/components/Deco";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Mariages & événements",
  description: "Bouquet de mariée, boutonnières, centres de table, arche, décoration de voiture : demandez un devis à Fleurs d'Adélaïde.",
};

const OFFERS = [
  { t: "La mariée", d: "Bouquet, couronne ou peigne fleuri, bracelet. Rond, bohème ou cascade.", c: "bg-rose-light" },
  { t: "Le cortège", d: "Boutonnières pour le marié, les témoins et les papas, bouquets de demoiselles d'honneur.", c: "bg-roi-light" },
  { t: "La cérémonie", d: "Arche, bouts de bancs, allée fleurie, compositions d'autel ou de mairie.", c: "bg-soleil-light" },
  { t: "La réception", d: "Centres de table, table d'honneur, plan de table et buffet fleuris.", c: "bg-feuille-light" },
  { t: "La voiture", d: "Capot, portières et rétroviseurs : la voiture des mariés en fête.", c: "bg-orange-light" },
  { t: "Les autres fêtes", d: "Baptême, anniversaire, fiançailles, séminaire : on fleurit tout.", c: "bg-violet-light" },
];

export default async function EventsPage() {
  const products = (await getProducts()).filter((p) => p.category === "mariage").slice(0, 4);

  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <div>
          <h1 className="text-5xl leading-none font-black sm:text-6xl">
            Mariages <span className="text-fuchsia italic">&amp;</span> événements
          </h1>
          <p className="mt-6 text-lg text-gris">
            Votre journée mérite des fleurs qui vous ressemblent. Elisabeth vous accompagne du premier échange au jour J : choix des fleurs de saison,
            des couleurs et des formes, dans le respect de votre budget.
          </p>
          <a href="#devis" className="btn btn-roi mt-8">
            Demander un devis
          </a>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div className="card-pop shape-arch aspect-[4/5] overflow-hidden">
            <FlowerArt seed="mariage-hero" palette={["#FFFFFF", "#FF8FC7", "#1F3BB3"]} background="#DFE5FF" className="h-full w-full" />
          </div>
          <Bloom className="spin-slow absolute -bottom-8 -left-8 h-28 w-28" color="#FFC21A" center="#E0218A" />
          <Sparkle className="sway absolute -top-4 -right-4 h-14 w-14" color="#FF7A1A" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="text-4xl font-black">Ce que je peux fleurir</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {OFFERS.map((o, i) => (
            <div key={o.t} className={`card-pop p-7 ${o.c} ${i % 2 ? "shape-petal-2" : "rounded-[32px]"}`}>
              <h3 className="text-2xl font-bold">{o.t}</h3>
              <p className="mt-2 text-gris">{o.d}</p>
            </div>
          ))}
        </div>
      </section>

      {products.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-4xl font-black">À commander directement</h2>
            <Link href="/boutique?categorie=mariage" className="btn btn-ghost btn-sm">
              Tout le rayon mariage
            </Link>
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}

      <section id="devis" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12 sm:px-6">
        <h2 className="text-4xl font-black">
          Demander un <span className="text-roi italic">devis</span>
        </h2>
        <p className="mt-3 mb-8 text-lg text-gris">Pour un mariage, pensez à me contacter quelques mois à l&apos;avance. Je vous réponds sous quelques jours.</p>
        <InquiryForm kind="devis" />
      </section>
    </>
  );
}
