import Link from "next/link";
import { CartButton } from "./cart/CartButton";
import { Bloom } from "./Deco";

const NAV = [
  { href: "/boutique", label: "Boutique" },
  { href: "/creer", label: "Créer mon bouquet" },
  { href: "/mariages-evenements", label: "Mariages & événements" },
  { href: "/realisations", label: "Réalisations" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-encre bg-creme/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2" aria-label="Fleurs d'Adélaïde, accueil">
          <Bloom className="h-10 w-10 transition group-hover:rotate-45" color="#E0218A" center="#FFC21A" />
          <span className="font-display text-xl font-black leading-none sm:text-2xl">
            Fleurs <span className="italic text-roi">d&apos;Adélaïde</span>
          </span>
        </Link>

        <nav aria-label="Menu principal" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3 py-2 font-medium transition hover:bg-roi hover:text-white">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <CartButton />
          <details className="group relative lg:hidden">
            <summary
              className="flex h-12 w-12 cursor-pointer list-none items-center justify-center rounded-full border-2 border-encre bg-white [&::-webkit-details-marker]:hidden"
              aria-label="Ouvrir le menu"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </summary>
            <nav aria-label="Menu mobile" className="card-pop absolute right-0 mt-3 grid w-64 gap-1 rounded-3xl bg-white p-3">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="rounded-2xl px-4 py-3 font-medium hover:bg-rose-light">
                  {n.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
