"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/actions/admin";
import type { Settings } from "@/lib/types";

const DAYS = [
  ["1", "Lundi"],
  ["2", "Mardi"],
  ["3", "Mercredi"],
  ["4", "Jeudi"],
  ["5", "Vendredi"],
  ["6", "Samedi"],
  ["0", "Dimanche"],
] as const;

export function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action, pending] = useActionState(saveSettings, null);
  return (
    <form action={action} className="grid gap-8">
      <section className="grid gap-4 rounded-[24px] border border-ligne bg-soleil-light p-6">
        <h2 className="text-xl font-black">Bandeau « du moment »</h2>
        <p className="text-sm text-gris">Affiché tout en haut du site. Laissez vide pour ne rien afficher.</p>
        <label className="field">
          Message
          <input className="input" name="announcement" maxLength={160} defaultValue={settings.announcement} placeholder="Fête des mères : commandez avant le 28 mai !" />
        </label>
        <label className="field">
          Lien (facultatif)
          <select className="input" name="announcement_link" defaultValue={settings.announcement_link}>
            <option value="">Pas de lien</option>
            <option value="/boutique">La boutique</option>
            <option value="/boutique?categorie=bouquets">Bouquets du moment</option>
            <option value="/boutique?categorie=sechees">Fleurs séchées</option>
            <option value="/boutique?categorie=mariage">Mariage</option>
            <option value="/creer">Créer mon bouquet</option>
            <option value="/mariages-evenements#devis">Demande de devis</option>
          </select>
        </label>
      </section>

      <section className="grid gap-4 rounded-[24px] border border-ligne bg-white p-6">
        <h2 className="text-xl font-black">L&apos;atelier</h2>
        <label className="field">
          Adresse de retrait
          <input className="input" name="pickup_address" defaultValue={settings.pickup_address} />
        </label>
        <label className="field">
          Infos de retrait (affichées aux clients)
          <input className="input" name="pickup_info" defaultValue={settings.pickup_info} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field">
            Téléphone affiché
            <input className="input" name="phone" defaultValue={settings.phone} />
          </label>
          <label className="field">
            E-mail affiché
            <input className="input" type="email" name="contact_email" defaultValue={settings.contact_email} />
          </label>
        </div>
      </section>

      <section className="grid gap-4 rounded-[24px] border border-ligne bg-white p-6">
        <h2 className="text-xl font-black">Créneaux de retrait</h2>
        <p className="text-sm text-gris">Pour chaque jour, les heures de début des créneaux d&apos;une heure, séparées par des virgules (ex. « 10:00, 11:00, 14:00 »). Laisser vide = fermé.</p>
        <div className="grid gap-3">
          {DAYS.map(([k, label]) => (
            <label key={k} className="grid items-center gap-2 sm:grid-cols-[120px_1fr]">
              <span className="font-medium">{label}</span>
              <input className="input" name={`opening_${k}`} defaultValue={(settings.opening[k] ?? []).join(", ")} placeholder="Fermé" />
            </label>
          ))}
        </div>
        <label className="field">
          Jours de fermeture exceptionnelle <span className="text-sm font-normal text-gris">— une date par ligne, format AAAA-MM-JJ (ex. 2026-12-25)</span>
          <textarea className="input font-mono" name="closures" defaultValue={settings.closures.join("\n")} rows={4} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field">
            Délai minimum boutique (jours)
            <input className="input" type="number" min={0} max={30} name="lead_days_shop" defaultValue={settings.lead_days_shop} />
          </label>
          <label className="field">
            Délai minimum compositions perso (jours)
            <input className="input" type="number" min={0} max={60} name="lead_days_custom" defaultValue={settings.lead_days_custom} />
          </label>
        </div>
      </section>

      <section className="grid gap-4 rounded-[24px] border border-ligne bg-white p-6">
        <h2 className="text-xl font-black">Page « À propos »</h2>
        <label className="field">
          Texte de présentation <span className="text-sm font-normal text-gris">(une ligne vide entre deux paragraphes)</span>
          <textarea className="input" name="about_text" defaultValue={settings.about_text} rows={8} />
        </label>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-roi" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer les réglages"}
        </button>
        {state && (
          <p className={`font-medium ${state.ok ? "text-feuille" : "text-fuchsia"}`} role="status">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
