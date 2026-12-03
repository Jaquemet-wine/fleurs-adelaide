import Link from "next/link";
import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { SCENES } from "@/lib/images";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "À propos" };

export default async function AboutPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div className="relative mx-auto w-full max-w-md">
          <div className="photo-frame aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[36px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={SCENES.atelier} alt="Fleuriste composant un bouquet à l'atelier (photo d'illustration)" className="h-full w-full object-cover" />
          </div>
        </div>
        <div>
          <p className="eyebrow text-fuchsia">L&apos;atelier</p>
          <h1 className="mt-3 text-6xl">Bonjour, moi c&apos;est Elisabeth</h1>
          <div className="mt-6 grid gap-4 text-lg leading-relaxed text-gris">
            {settings.about_text.split(/\n+/).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/boutique" className="btn btn-roi">
              Découvrir la boutique
            </Link>
            <a href={SITE.instagram} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">
              {SITE.instagramHandle}
            </a>
          </div>
        </div>
      </div>

      <div className="mt-20 grid gap-6 md:grid-cols-3">
        {[
          { t: "Des fleurs de saison", d: "Je travaille avec les arrivages du moment, pour des fleurs fraîches et belles plus longtemps.", c: "bg-feuille-light" },
          { t: "Frais & séché", d: "Les fleurs séchées se gardent des mois : idéales pour un souvenir ou une déco durable.", c: "bg-soleil-light" },
          { t: "Fait main, sur commande", d: "Chaque création est composée pour vous, jamais en série.", c: "bg-rose-light" },
        ].map((v) => (
          <div key={v.t} className={`card-pop rounded-[32px] p-8 ${v.c}`}>
            <h2 className="text-2xl font-bold">{v.t}</h2>
            <p className="mt-2 text-gris">{v.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
