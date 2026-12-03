import Link from "next/link";
import { SITE } from "@/lib/site";
import { Logo } from "./Header";

export function Footer() {
  return (
    <footer className="mt-28 bg-nuit text-white">
      <div className="mx-auto max-w-7xl px-6 pt-20">
        <p className="font-display text-5xl leading-[0.95] sm:text-7xl">
          Des fleurs pour <span className="text-soleil italic">tous</span> vos <span className="text-rose italic">grands</span> jours.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/creer" className="btn btn-soleil">
            Créer mon bouquet
          </Link>
          <Link href="/mariages-evenements#devis" className="btn btn-ghost text-white">
            Demander un devis
          </Link>
        </div>
      </div>
      <div className="mx-auto mt-16 grid max-w-7xl gap-10 border-t border-white/15 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-md text-white/70">
            {SITE.owner} · {SITE.tagline}. Créations florales fraîches et séchées, sur commande, à retirer à l&apos;atelier.
          </p>
          <a href={SITE.instagram} className="mt-6 inline-flex items-center gap-2 font-semibold text-rose hover:text-white" target="_blank" rel="noopener noreferrer">
            Instagram · {SITE.instagramHandle} →
          </a>
        </div>
        <nav aria-label="Plan du site" className="grid content-start gap-2 text-white/80">
          <p className="eyebrow mb-2 text-soleil">Le site</p>
          <Link href="/boutique" className="hover:text-white">Boutique</Link>
          <Link href="/creer" className="hover:text-white">Créer mon bouquet</Link>
          <Link href="/mariages-evenements" className="hover:text-white">Mariages & événements</Link>
          <Link href="/realisations" className="hover:text-white">Réalisations</Link>
          <Link href="/contact" className="hover:text-white">Contact</Link>
        </nav>
        <nav aria-label="Informations légales" className="grid content-start gap-2 text-white/80">
          <p className="eyebrow mb-2 text-soleil">Infos</p>
          <Link href="/mentions-legales" className="hover:text-white">Mentions légales</Link>
          <Link href="/cgv" className="hover:text-white">Conditions générales de vente</Link>
          <Link href="/confidentialite" className="hover:text-white">Confidentialité</Link>
        </nav>
      </div>
      <p className="border-t border-white/15 px-6 py-5 text-center text-sm text-white/55">
        © {SITE.name} · Photos : Fleurs d&apos;Adélaïde (et quelques illustrations Pexels)
      </p>
    </footer>
  );
}
