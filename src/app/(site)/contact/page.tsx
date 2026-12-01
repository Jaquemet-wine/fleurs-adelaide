import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { SITE } from "@/lib/site";
import { slotLabel } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact & retrait" };

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const DAY_KEYS = ["1", "2", "3", "4", "5", "6", "0"];

export default async function ContactPage() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-5xl font-black sm:text-6xl">
        Contact <span className="text-feuille italic">&amp;</span> retrait
      </h1>
      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div className="grid content-start gap-6">
          <div className="card-pop rounded-[32px] bg-roi p-8 text-white">
            <h2 className="text-2xl font-bold">L&apos;atelier</h2>
            <p className="mt-2 text-lg">{s.pickup_address}</p>
            <p className="mt-2 opacity-90">{s.pickup_info}</p>
          </div>
          <div className="card-pop rounded-[32px] bg-white p-8">
            <h2 className="text-2xl font-bold">Créneaux de retrait</h2>
            <dl className="mt-4 grid gap-2">
              {DAY_KEYS.map((k, i) => {
                const slots = s.opening[k] ?? [];
                return (
                  <div key={k} className="flex justify-between gap-4 border-b border-encre/10 pb-2">
                    <dt className="font-medium">{DAYS[i]}</dt>
                    <dd className="text-right text-gris">
                      {slots.length ? `${slotLabel(slots[0]).split(" – ")[0]} – ${slotLabel(slots[slots.length - 1]).split(" – ")[1]}` : "Fermé"}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
          <div className="card-pop rounded-[32px] bg-soleil p-8">
            <h2 className="text-2xl font-bold">Me joindre</h2>
            <ul className="mt-3 grid gap-2">
              {s.phone && (
                <li>
                  Téléphone : <a className="font-bold underline" href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a>
                </li>
              )}
              {s.contact_email && (
                <li>
                  E-mail : <a className="font-bold underline" href={`mailto:${s.contact_email}`}>{s.contact_email}</a>
                </li>
              )}
              <li>
                Instagram : <a className="font-bold underline" href={SITE.instagram} target="_blank" rel="noopener noreferrer">{SITE.instagramHandle}</a>
              </li>
            </ul>
          </div>
        </div>
        <div>
          <h2 className="mb-6 text-3xl font-black">Écrire un message</h2>
          <InquiryForm kind="contact" />
        </div>
      </div>
    </div>
  );
}
