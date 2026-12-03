import Link from "next/link";
import { getProducts } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { SCENES } from "@/lib/images";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

const WORDS = ["Bouquets du moment", "Mariages", "Fleurs séchées", "Créations sur mesure", "Retrait à l'atelier", "Bretagne"];

function Photo({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`h-full w-full object-cover ${className}`} />;
}

export default async function HomePage() {
  const products = await getProducts();
  const featured = products.filter((p) => p.is_featured).slice(0, 4);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-nuit text-white">
        <div className="pointer-events-none absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-roi opacity-60 blur-[120px]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-[420px] w-[420px] rounded-full bg-fuchsia opacity-40 blur-[120px]" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20 lg:pb-28">
          <div>
            <p className="eyebrow text-soleil">{SITE.tagline}</p>
            <h1 className="mt-5 text-[3.6rem] leading-[0.92] sm:text-7xl lg:text-[6.2rem]">
              Des fleurs qui
              <br />
              <span className="text-rose italic">font la fête</span>
              <span className="text-soleil">.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/75 sm:text-xl">
              Bouquets éclatants, fleurs séchées et décors de mariage, composés à la main par {SITE.owner}. Choisissez une création ou
              imaginez la vôtre, puis venez la chercher à l&apos;atelier.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/boutique" className="btn btn-soleil">
                Voir la boutique
              </Link>
              <Link href="/creer" className="btn btn-ghost text-white">
                Créer mon bouquet →
              </Link>
            </div>
          </div>

          <div className="relative mx-auto grid h-[460px] w-full max-w-[560px] grid-cols-[1.25fr_1fr] gap-4 sm:h-[560px]">
            <div className="row-span-2 overflow-hidden rounded-t-[999px] rounded-b-[32px]">
              <Photo src={SCENES.heroMain} alt="Grand bouquet d'hortensias par Fleurs d'Adélaïde" />
            </div>
            <div className="overflow-hidden rounded-[32px] rounded-tr-[120px]">
              <Photo src={SCENES.heroSide} alt="Composition bleue et blanche sur colonne dorée" />
            </div>
            <div className="overflow-hidden rounded-[32px] rounded-bl-[120px]">
              <Photo src={SCENES.heroSmall} alt="Bouquet de mariée aux pivoines" />
            </div>
            <div className="absolute -bottom-6 -left-4 rotate-[-6deg] rounded-2xl bg-soleil px-5 py-3 font-display text-2xl text-encre shadow-xl sm:-left-10">
              Fait main, <span className="italic">sur commande</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Bandeau défilant ---------- */}
      <div className="overflow-hidden bg-roi py-4 text-white" aria-hidden="true">
        <div className="marquee font-display text-3xl italic">
          {[...WORDS, ...WORDS].map((w, i) => (
            <span key={i} className="flex items-center gap-12 whitespace-nowrap">
              {w} <span className="text-soleil not-italic">✺</span>
            </span>
          ))}
        </div>
      </div>

      {/* ---------- Trois portes ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-2xl text-5xl sm:text-6xl">
            Trois façons de <span className="text-fuchsia italic">se faire plaisir</span>
          </h2>
          <p className="max-w-sm text-gris">Prêt à offrir, composé fleur par fleur, ou pensé pour le plus beau jour de votre vie.</p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { href: "/boutique", title: "La boutique", text: "Des créations prêtes à commander, payées en ligne ou au retrait.", img: SCENES.boutique, tint: "from-roi/90" },
            { href: "/creer", title: "Composer mon bouquet", text: "Fleurs, feuillages, couleurs, emballage : vous choisissez tout.", img: SCENES.atelier, tint: "from-fuchsia/90" },
            { href: "/mariages-evenements", title: "Mariages & événements", text: "Un devis sur mesure pour fleurir le jour J.", img: SCENES.reception, tint: "from-orange/90" },
          ].map((d, i) => (
            <Link
              key={d.href}
              href={d.href}
              className={`group relative flex min-h-[440px] flex-col justify-end overflow-hidden p-8 text-white ${i === 1 ? "rounded-t-[999px] rounded-b-[32px]" : "rounded-[32px]"}`}
            >
              <Photo src={d.img} alt="" className="absolute inset-0 transition duration-700 group-hover:scale-105" />
              <div className={`absolute inset-0 bg-gradient-to-t ${d.tint} via-black/25 to-transparent`} aria-hidden="true" />
              <div className="relative">
                <h3 className="text-4xl">{d.title}</h3>
                <p className="mt-2 text-lg text-white/90">{d.text}</p>
                <span className="mt-5 inline-flex items-center gap-2 font-bold">
                  Découvrir <span className="transition group-hover:translate-x-1">→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Coups de cœur ---------- */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-5xl sm:text-6xl">
              Les coups de <span className="text-roi italic">cœur</span>
            </h2>
            <Link href="/boutique" className="btn btn-ghost btn-sm">
              Toute la boutique
            </Link>
          </div>
          <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- Configurateur ---------- */}
      <section className="bg-fuchsia text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-24 sm:px-6 lg:grid-cols-2">
          <div className="relative mx-auto w-full max-w-md lg:order-2">
            <div className="aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[40px] shadow-2xl">
              <Photo src={SCENES.configurateur} alt="Bouquet de roses orange et germinis" />
            </div>
            <div className="absolute -bottom-5 -left-5 rounded-2xl bg-white px-5 py-4 text-encre shadow-xl">
              <p className="eyebrow text-gris">Fourchette indicative</p>
              <p className="font-display text-3xl">45 € – 60 €</p>
            </div>
          </div>
          <div>
            <p className="eyebrow text-soleil">Le configurateur</p>
            <h2 className="mt-3 text-5xl sm:text-6xl">
              Composez votre bouquet, <span className="italic">on vous le montre.</span>
            </h2>
            <ol className="mt-10 grid gap-5 text-lg">
              {["L'occasion et pour qui", "Le style et la taille", "Vos couleurs, vos fleurs, vos feuillages", "Un visuel de ce que ça pourrait donner", "Un prix confirmé par Elisabeth"].map((s, i) => (
                <li key={s} className="flex items-center gap-5 border-b border-white/25 pb-4">
                  <span className="font-display text-4xl text-soleil italic">{String(i + 1).padStart(2, "0")}</span>
                  {s}
                </li>
              ))}
            </ol>
            <Link href="/creer" className="btn btn-soleil mt-10">
              Je compose mon bouquet
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Mariages ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div className="grid grid-cols-2 gap-4">
            <div className="aspect-[3/4] overflow-hidden rounded-[28px] rounded-tl-[140px]">
              <Photo src={SCENES.mariee} alt="Bouquet de mariée blanc et rose" />
            </div>
            <div className="mt-16 aspect-[3/4] overflow-hidden rounded-[28px] rounded-br-[140px]">
              <Photo src={SCENES.table} alt="Centre de table de mariage" />
            </div>
          </div>
          <div>
            <p className="eyebrow text-roi">Fleuriste événementiel</p>
            <h2 className="mt-3 text-5xl sm:text-6xl">
              Votre mariage <span className="text-orange italic">en fleurs</span>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-gris">
              Bouquet de mariée, boutonnières, bracelets et couronnes, centres de table, arche, voiture des mariés… Racontez-moi votre journée, je vous
              prépare un devis sur mesure.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Bouquet de mariée", "Boutonnières", "Centres de table", "Voiture des mariés", "Arche", "Couronnes"].map((t, i) => (
                <span key={t} className={`rounded-full px-4 py-1.5 text-sm font-bold ${["bg-roi text-white", "bg-soleil", "bg-fuchsia text-white", "bg-orange text-white", "bg-nuit text-white", "bg-feuille text-white"][i]}`}>
                  {t}
                </span>
              ))}
            </div>
            <Link href="/mariages-evenements#devis" className="btn btn-roi mt-9">
              Demander un devis
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Comment ça marche ---------- */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-px overflow-hidden rounded-[32px] bg-ligne md:grid-cols-3">
          {[
            { n: "01", t: "Vous commandez", d: "Dans la boutique ou via le configurateur, avec votre jour et votre créneau de retrait.", c: "text-roi" },
            { n: "02", t: "Elisabeth compose", d: "Chaque création est faite à la main, avec les fleurs du moment.", c: "text-fuchsia" },
            { n: "03", t: "Vous retirez à l'atelier", d: "Paiement en ligne à la commande, ou en espèces sur place.", c: "text-orange" },
          ].map((s) => (
            <div key={s.n} className="bg-white p-10">
              <p className={`font-display text-6xl italic ${s.c}`}>{s.n}</p>
              <h3 className="mt-4 text-3xl">{s.t}</h3>
              <p className="mt-2 text-gris">{s.d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
