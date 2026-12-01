import Link from "next/link";
import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { FlowerArt } from "@/components/FlowerArt";
import { Bloom, Leaf } from "@/components/Deco";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "À propos" };

export default async function AboutPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div className="relative mx-auto w-full max-w-md">
          <div className="card-pop shape-petal aspect-square overflow-hidden">
            <FlowerArt seed="atelier" palette={["#FFC21A", "#1F3BB3", "#E0218A", "#FF7A1A"]} background="#ECE2FA" className="h-full w-full" title="Illustration de l'atelier (photo à venir)" />
          </div>
          <Leaf className="sway absolute -top-8 -left-4 h-20 w-20" />
          <Bloom className="spin-slow absolute -right-6 -bottom-6 h-24 w-24" color="#E0218A" center="#FFF8EE" />
        </div>
        <div>
          <p className="font-bold tracking-widest text-fuchsia uppercase">À propos</p>
          <h1 className="mt-2 text-5xl font-black">Bonjour, moi c&apos;est Elisabeth</h1>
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
