import Link from "next/link";
import { SITE } from "@/lib/site";
import { Bloom, Sparkle } from "./Deco";

export function Footer({ address }: { address?: string }) {
  return (
    <footer className="relative mt-24 overflow-hidden bg-encre text-creme">
      <Bloom className="spin-slow absolute -top-16 -right-16 h-56 w-56 opacity-90" color="#1F3BB3" center="#FFC21A" petals={10} />
      <Sparkle className="absolute bottom-10 left-6 h-12 w-12" color="#FF7A1A" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-4xl font-black">
            Fleurs <span className="italic text-rose">d&apos;Adélaïde</span>
          </p>
          <p className="mt-3 max-w-md text-creme/80">
            {SITE.owner} · {SITE.tagline}. Créations florales fraîches et séchées, sur commande, à retirer à l&apos;atelier.
          </p>
          {address && <p className="mt-3 text-creme/80">{address}</p>}
          <a href={SITE.instagram} className="btn btn-fuchsia btn-sm mt-6" target="_blank" rel="noopener noreferrer">
            Suivre {SITE.instagramHandle}
          </a>
        </div>
        <nav aria-label="Plan du site" className="grid content-start gap-2">
          <p className="font-display text-lg font-bold text-soleil">Le site</p>
          <Link href="/boutique" className="hover:text-soleil">Boutique</Link>
          <Link href="/creer" className="hover:text-soleil">Créer mon bouquet</Link>
          <Link href="/mariages-evenements" className="hover:text-soleil">Mariages & événements</Link>
          <Link href="/realisations" className="hover:text-soleil">Réalisations</Link>
          <Link href="/contact" className="hover:text-soleil">Contact</Link>
        </nav>
        <nav aria-label="Informations légales" className="grid content-start gap-2">
          <p className="font-display text-lg font-bold text-soleil">Infos</p>
          <Link href="/mentions-legales" className="hover:text-soleil">Mentions légales</Link>
          <Link href="/cgv" className="hover:text-soleil">Conditions générales de vente</Link>
          <Link href="/confidentialite" className="hover:text-soleil">Confidentialité</Link>
        </nav>
      </div>
      <p className="relative border-t border-creme/20 px-6 py-5 text-center text-sm text-creme/70">
        © {SITE.name} · Fait avec des fleurs en Bretagne
      </p>
    </footer>
  );
}
