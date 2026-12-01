import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/auth";
import { isDbConfigured } from "@/lib/supabase/server";
import { logout } from "@/app/actions/admin";
import { Bloom } from "@/components/Deco";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Espace de gestion", template: "%s · Gestion" }, robots: { index: false } };

const NAV = [
  { href: "/admin", label: "Aujourd'hui" },
  { href: "/admin/commandes", label: "Commandes" },
  { href: "/admin/demandes", label: "Compositions perso" },
  { href: "/admin/messages", label: "Devis & messages" },
  { href: "/admin/produits", label: "Produits" },
  { href: "/admin/catalogue", label: "Fleurs & options" },
  { href: "/admin/compositions", label: "Prix du configurateur" },
  { href: "/admin/galerie", label: "Galerie" },
  { href: "/admin/reglages", label: "Réglages" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="min-h-screen bg-creme">
      <header className="border-b-2 border-encre bg-roi text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/admin" className="flex items-center gap-2 font-display text-xl font-black">
            <Bloom className="h-8 w-8" color="#FFC21A" center="#E0218A" /> Espace Elisabeth
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/" className="underline" target="_blank">
              Voir le site
            </Link>
            <span className="hidden opacity-80 sm:inline">{admin.email}</span>
            <form action={logout}>
              <button className="btn btn-sm bg-white text-encre">Déconnexion</button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl flex-wrap gap-8 px-4 py-6">
        <nav aria-label="Menu de gestion" className="flex w-full flex-wrap gap-2 lg:w-56 lg:flex-col">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full border-2 border-encre bg-white px-4 py-2 text-sm font-semibold hover:bg-soleil">
              {n.label}
            </Link>
          ))}
        </nav>
        <main className="min-w-0 flex-[999_1_560px]">
          {!isDbConfigured() && <p className="mb-6 rounded-2xl bg-orange-light p-4">La base de données n&apos;est pas configurée.</p>}
          {children}
        </main>
      </div>
    </div>
  );
}
