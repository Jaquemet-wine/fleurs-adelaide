import type { Metadata } from "next";
import { DEMO, getCatalog, getCompositionTypes, getSettings } from "@/lib/data";
import { availableDates, slotsFor } from "@/lib/slots";
import { Configurator } from "./Configurator";
import { Sparkle } from "@/components/Deco";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Créer mon bouquet",
  description: "Composez votre bouquet sur mesure : occasion, style, couleurs, fleurs, feuillages et finitions, avec un visuel d'inspiration et une fourchette de prix.",
};

export default async function CreatePage() {
  const [types, catalog, settings] = await Promise.all([getCompositionTypes(), getCatalog(), getSettings()]);
  const dates = availableDates(settings, settings.lead_days_custom).map((date) => ({ date, slots: slotsFor(settings, date) }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="relative max-w-3xl">
        <Sparkle className="sway absolute -top-4 -right-10 hidden h-14 w-14 sm:block" color="#FFC21A" />
        <h1 className="text-5xl leading-none font-black sm:text-6xl">
          Créer <span className="text-fuchsia italic">mon</span> bouquet
        </h1>
        <p className="mt-4 text-lg text-gris">
          Choisissez tout, fleur par fleur. Vous obtenez une fourchette de prix et un visuel d&apos;inspiration ; Elisabeth vous confirme ensuite le prix
          définitif. Retrait à l&apos;atelier à partir de J+{settings.lead_days_custom}.
        </p>
      </div>
      <div className="mt-10">
        <Configurator types={types} catalog={catalog} premiumCents={settings.premium_flower_cents} dates={dates} demo={DEMO()} />
      </div>
    </div>
  );
}
