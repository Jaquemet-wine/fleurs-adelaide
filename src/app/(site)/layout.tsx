import { CartProvider } from "@/components/cart/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import Link from "next/link";
import { DEMO, getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <CartProvider>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-soleil focus:px-4 focus:py-2">
        Aller au contenu
      </a>
      {settings.announcement &&
        (settings.announcement_link ? (
          <Link href={settings.announcement_link} className="block bg-fuchsia px-4 py-2.5 text-center text-sm font-bold text-white hover:bg-roi">
            {settings.announcement} →
          </Link>
        ) : (
          <p className="bg-fuchsia px-4 py-2.5 text-center text-sm font-bold text-white">{settings.announcement}</p>
        ))}
      {DEMO() && (
        <p className="bg-soleil px-4 py-1.5 text-center text-xs font-medium">
          Mode démonstration : catalogue provisoire, les commandes ne sont pas encore enregistrées.
        </p>
      )}
      <Header />
      <main id="contenu" className="overflow-x-clip">{children}</main>
      <Footer />
    </CartProvider>
  );
}
