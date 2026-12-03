import Link from "next/link";
import { CartButton } from "./cart/CartButton";

const NAV = [
  { href: "/boutique", label: "Boutique" },
  { href: "/creer", label: "Créer mon bouquet" },
  { href: "/mariages-evenements", label: "Mariages & événements" },
  { href: "/realisations", label: "Réalisations" },
  { href: "/a-propos", label: "L'atelier" },
  { href: "/contact", label: "Contact" },
];

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`font-display text-[1.7rem] leading-none sm:text-3xl ${light ? "text-white" : "text-encre"}`}>
      Fleurs <span className="text-fuchsia italic">d&apos;Adélaïde</span>
    </span>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-ligne bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="Fleurs d'Adélaïde, accueil">
          <Logo />
        </Link>

        <nav aria-label="Menu principal" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3 py-2 text-[0.95rem] font-semibold text-encre/80 transition hover:text-roi">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <CartButton />
          <details className="relative lg:hidden">
            <summary
              className="flex h-12 w-12 cursor-pointer list-none items-center justify-center rounded-full border border-ligne bg-white [&::-webkit-details-marker]:hidden"
              aria-label="Ouvrir le menu"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h10" />
              </svg>
            </summary>
            <nav aria-label="Menu mobile" className="absolute right-0 mt-3 grid w-72 gap-1 rounded-3xl bg-nuit p-3 text-white shadow-2xl">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="rounded-2xl px-4 py-3 font-display text-2xl hover:bg-white/10">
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
