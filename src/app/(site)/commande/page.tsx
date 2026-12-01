import type { Metadata } from "next";
import { DEMO, getSettings } from "@/lib/data";
import { availableDates, slotsFor } from "@/lib/slots";
import { isStripeConfigured } from "@/lib/stripe";
import { CheckoutForm } from "./CheckoutForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Commande et paiement" };

export default async function CheckoutPage() {
  const settings = await getSettings();
  const dates = availableDates(settings, settings.lead_days_shop).map((date) => ({ date, slots: slotsFor(settings, date) }));
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-5xl font-black">
        Commande <span className="text-fuchsia italic">&amp;</span> paiement
      </h1>
      <CheckoutForm dates={dates} stripeEnabled={isStripeConfigured()} address={settings.pickup_address} demo={DEMO()} />
    </div>
  );
}
