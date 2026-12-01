import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE, baseUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl()),
  title: {
    default: `${SITE.name} · ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description:
    "Bouquets, fleurs séchées, décoration de mariage et compositions sur mesure, par Elisabeth Ramé, fleuriste événementiel en Bretagne. Commande en ligne et retrait à l'atelier.",
  openGraph: { siteName: SITE.name, locale: "fr_FR", type: "website" },
};

export const viewport: Viewport = { themeColor: "#1F3BB3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..900;1,9..144,400..900&family=Outfit:wght@300..700&display=swap"
        />
      </head>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
