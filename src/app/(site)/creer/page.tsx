import type { Metadata } from "next";
import { DEMO, getCatalog, getCompositionTypes, getSettings } from "@/lib/data";
import { availableDates, slotsFor } from "@/lib/slots";
import { Configurator } from "./Configurator";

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
        <p className="eyebrow text-roi">Le configurateur</p>
        <h1 className="mt-3 text-6xl leading-none sm:text-7xl">
          Créer <span className="text-fuchsia italic">mon bouquet</span>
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
