import Link from "next/link";
import { getProducts } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { FlowerArt } from "@/components/FlowerArt";
import { Bloom, Leaf, Sparkle, Wave } from "@/components/Deco";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

const WORDS = ["Bouquets du moment", "Mariages", "Fleurs séchées", "Créations sur mesure", "Retrait à l'atelier", "Bretagne"];

export default async function HomePage() {
  const products = await getProducts();
  const featured = products.filter((p) => p.is_featured).slice(0, 4);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        <Sparkle className="sway absolute top-10 left-[46%] hidden h-14 w-14 md:block" color="#FFC21A" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-10 pb-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border-2 border-encre bg-white px-4 py-1.5 text-sm font-semibold">
              <span className="h-2.5 w-2.5 rounded-full bg-feuille" aria-hidden="true" /> {SITE.tagline}
            </p>
            <h1 className="mt-6 text-5xl leading-[0.95] font-black sm:text-6xl lg:text-7xl">
              Des fleurs <span className="text-fuchsia italic">qui ont</span> <span className="relative inline-block text-roi">du caractère</span>
              <span className="text-orange">.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-gris sm:text-xl">
              Bouquets colorés, fleurs séchées et décors de mariage, composés à la main par {SITE.owner}. Choisissez une création ou imaginez la
              vôtre, puis venez la chercher à l&apos;atelier.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/boutique" className="btn btn-roi">
                Voir la boutique
              </Link>
              <Link href="/creer" className="btn btn-soleil">
                Créer mon bouquet
              </Link>
            </div>
          </div>

          <div className="relative mx-auto grid h-[440px] w-full max-w-[520px] grid-cols-2 gap-4 sm:h-[520px]">
            <div className="card-pop shape-arch row-span-2 overflow-hidden bg-white">
              <FlowerArt seed="hero-1" palette={["#1F3BB3", "#E0218A", "#FFC21A", "#FFFFFF"]} background="#DFE5FF" className="h-full w-full" />
            </div>
            <div className="card-pop shape-petal overflow-hidden bg-white">
              <FlowerArt seed="hero-2" palette={["#FF7A1A", "#FFC21A", "#E0218A"]} background="#FFF1C7" className="h-full w-full" />
            </div>
            <div className="card-pop shape-arch-down overflow-hidden bg-white">
              <FlowerArt seed="hero-3" palette={["#7B3FC4", "#FF8FC7", "#FFFFFF"]} background="#FFE3F1" variant="seche" className="h-full w-full" />
            </div>
            <Bloom className="spin-slow absolute -bottom-8 -left-8 h-28 w-28" color="#FF7A1A" center="#1F3BB3" />
            <Leaf className="sway absolute -top-6 right-6 h-16 w-16" />
          </div>
        </div>
      </section>

      {/* ---------- Bandeau défilant ---------- */}
      <div className="overflow-hidden border-y-2 border-encre bg-roi py-4 text-white" aria-hidden="true">
        <div className="marquee font-display text-2xl font-bold italic">
          {[...WORDS, ...WORDS].map((w, i) => (
            <span key={i} className="flex items-center gap-12 whitespace-nowrap">
              {w} <span className="text-soleil">✿</span>
            </span>
          ))}
        </div>
      </div>

      {/* ---------- Trois portes ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="max-w-2xl text-4xl font-black sm:text-5xl">Trois façons de se faire plaisir</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { href: "/boutique", title: "Choisir dans la boutique", text: "Des créations prêtes à commander, payées en ligne ou au retrait.", bg: "bg-fuchsia", fg: "text-white", shape: "rounded-[40px] rounded-tl-[140px]", c: "#FFC21A" },
            { href: "/creer", title: "Composer mon bouquet", text: "Fleurs, feuillages, couleurs, emballage : vous choisissez, on vous montre le résultat.", bg: "bg-roi", fg: "text-white", shape: "rounded-t-[160px] rounded-b-[40px]", c: "#FF8FC7" },
            { href: "/mariages-evenements", title: "Fleurir un événement", text: "Mariage, baptême, anniversaire : un devis sur mesure pour le jour J.", bg: "bg-orange", fg: "text-encre", shape: "rounded-[40px] rounded-br-[140px]", c: "#1F3BB3" },
          ].map((d) => (
            <Link key={d.href} href={d.href} className={`card-pop group relative flex min-h-72 flex-col justify-end overflow-hidden p-8 pt-24 transition hover:-translate-y-1 hover:-rotate-1 ${d.bg} ${d.fg} ${d.shape}`}>
              <Bloom className="absolute -top-10 -right-10 h-28 w-28 transition duration-700 group-hover:rotate-90" color={d.c} center="#FFF8EE" />
              <h3 className="text-3xl font-black leading-tight">{d.title}</h3>
              <p className="mt-3 text-lg opacity-90">{d.text}</p>
              <span className="mt-6 font-bold underline decoration-2 underline-offset-4">C&apos;est par ici →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Coups de cœur ---------- */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-4xl font-black sm:text-5xl">
              Les coups de <span className="text-fuchsia italic">cœur</span>
            </h2>
            <Link href="/boutique" className="btn btn-ghost btn-sm">
              Toute la boutique
            </Link>
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- Configurateur ---------- */}
      <section className="relative">
        <Wave color="#7B3FC4" className="block h-12 w-full" />
        <div className="bg-violet text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2">
            <div>
              <p className="font-bold tracking-widest text-soleil uppercase">Nouveau</p>
              <h2 className="mt-2 text-4xl font-black sm:text-5xl">Composez votre bouquet, on vous le montre.</h2>
              <ol className="mt-8 grid gap-4 text-lg">
                {["L'occasion et pour qui", "Le style et la taille", "Vos couleurs, vos fleurs, vos feuillages", "Un visuel de ce que ça pourrait donner", "Une fourchette de prix, confirmée par Elisabeth"].map((s, i) => (
                  <li key={s} className="flex items-center gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white bg-soleil font-bold text-encre">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
              <Link href="/creer" className="btn btn-soleil mt-10">
                Je compose mon bouquet
              </Link>
            </div>
            <div className="relative mx-auto w-full max-w-md">
              <div className="card-pop shape-petal aspect-[4/5] overflow-hidden bg-white">
                <FlowerArt seed="configurateur" palette={["#1F3BB3", "#FFC21A", "#E0218A", "#FF7A1A"]} background="#FFF8EE" className="h-full w-full" />
              </div>
              <Sparkle className="sway absolute -top-6 -left-6 h-16 w-16" color="#FF8FC7" />
            </div>
          </div>
        </div>
        <Wave color="#7B3FC4" className="block h-12 w-full" flip />
      </section>

      {/* ---------- Mariages ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="card-pop relative overflow-hidden rounded-[48px] bg-soleil p-8 sm:p-14">
          <Bloom className="absolute -right-10 -bottom-10 h-52 w-52" color="#1F3BB3" center="#FF8FC7" petals={10} />
          <div className="relative max-w-2xl">
            <h2 className="text-4xl font-black sm:text-5xl">Votre mariage en fleurs</h2>
            <p className="mt-4 text-lg">
              Bouquet de mariée, boutonnières, bracelets et couronnes, centres de table, arche, décoration de la voiture des mariés… Racontez-moi votre
              journée, je vous prépare un devis.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Bouquet de mariée", "Boutonnières", "Centres de table", "Voiture des mariés", "Arche", "Couronnes"].map((t) => (
                <span key={t} className="rounded-full border-2 border-encre bg-white px-4 py-1.5 font-medium">
                  {t}
                </span>
              ))}
            </div>
            <Link href="/mariages-evenements#devis" className="btn btn-roi mt-8">
              Demander un devis
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Retrait ---------- */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="text-4xl font-black sm:text-5xl">Comment ça marche ?</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { n: "1", t: "Vous commandez", d: "Dans la boutique ou via le configurateur, en choisissant votre jour et votre créneau de retrait.", c: "bg-rose-light" },
            { n: "2", t: "Elisabeth compose", d: "Chaque création est faite à la main, avec les fleurs du moment.", c: "bg-feuille-light" },
            { n: "3", t: "Vous retirez à l'atelier", d: "Paiement en ligne à la commande, ou en espèces sur place.", c: "bg-roi-light" },
          ].map((s) => (
            <div key={s.n} className={`card-pop rounded-[32px] p-8 ${s.c}`}>
              <p className="font-display text-6xl font-black text-roi">{s.n}</p>
              <h3 className="mt-2 text-2xl font-bold">{s.t}</h3>
              <p className="mt-2 text-gris">{s.d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
