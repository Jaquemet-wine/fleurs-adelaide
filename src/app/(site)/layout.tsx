import { CartProvider } from "@/components/cart/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DEMO } from "@/lib/data";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-soleil focus:px-4 focus:py-2">
        Aller au contenu
      </a>
      {DEMO() && (
        <p className="bg-soleil px-4 py-2 text-center text-sm font-medium">
          Mode démonstration : catalogue provisoire, les commandes ne sont pas encore enregistrées.
        </p>
      )}
      <Header />
      <main id="contenu" className="overflow-x-clip">{children}</main>
      <Footer />
    </CartProvider>
  );
}
