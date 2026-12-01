"use client";

import { useActionState } from "react";
import { sendInquiry } from "@/app/actions/inquiries";

const SERVICES = [
  "Bouquet de mariée",
  "Boutonnières",
  "Bracelets / couronnes",
  "Bouquets de demoiselles d'honneur",
  "Décoration de cérémonie",
  "Arche fleurie",
  "Centres de table",
  "Décoration de voiture",
  "Vin d'honneur / buffet",
  "Fleurs séchées",
];

const EVENTS = ["Mariage", "Baptême", "Anniversaire", "Fiançailles", "Communion", "Événement d'entreprise", "Obsèques", "Autre"];

export function InquiryForm({ kind }: { kind: "devis" | "contact" }) {
  const [state, action, pending] = useActionState(sendInquiry, null);
  const err = (k: string) =>
    state?.errors?.[k] ? (
      <span id={`${k}-err`} className="text-sm font-medium text-fuchsia">
        {state.errors[k]}
      </span>
    ) : null;

  if (state?.ok) {
    return (
      <div className="card-pop rounded-[32px] bg-feuille-light p-8" role="status">
        <p className="font-display text-2xl font-bold">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="card-pop grid gap-5 rounded-[32px] bg-white p-6 sm:grid-cols-2 sm:p-10" noValidate>
      <input type="hidden" name="kind" value={kind} />
      <div className="hidden" aria-hidden="true">
        <label>
          Ne pas remplir <input name="site_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="field">
        Nom et prénom
        <input className="input" name="name" autoComplete="name" required aria-invalid={!!state?.errors?.name} aria-describedby="name-err" />
        {err("name")}
      </label>
      <label className="field">
        E-mail
        <input className="input" type="email" name="email" autoComplete="email" required aria-invalid={!!state?.errors?.email} aria-describedby="email-err" />
        {err("email")}
      </label>
      <label className="field">
        Téléphone <span className="text-sm font-normal text-gris">(facultatif)</span>
        <input className="input" type="tel" name="phone" autoComplete="tel" />
      </label>

      {kind === "devis" && (
        <>
          <label className="field">
            Type d&apos;événement
            <select className="input" name="event_type" defaultValue="Mariage">
              {EVENTS.map((e) => (
                <option key={e}>{e}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Date de l&apos;événement
            <input className="input" type="date" name="event_date" required aria-invalid={!!state?.errors?.event_date} aria-describedby="event_date-err" />
            {err("event_date")}
          </label>
          <label className="field">
            Lieu
            <input className="input" name="location" placeholder="Commune, salle…" />
          </label>
          <label className="field">
            Nombre d&apos;invités
            <input className="input" type="number" min="1" name="guests" inputMode="numeric" />
          </label>
          <label className="field">
            Budget fleurs envisagé
            <select className="input" name="budget" defaultValue="">
              <option value="">Je ne sais pas encore</option>
              <option>Moins de 300 €</option>
              <option>300 à 600 €</option>
              <option>600 à 1 200 €</option>
              <option>1 200 à 2 500 €</option>
              <option>Plus de 2 500 €</option>
            </select>
          </label>
          <fieldset className="sm:col-span-2">
            <legend className="font-medium">Ce qui vous intéresse</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {SERVICES.map((s) => (
                <label key={s} className="chip has-[:checked]:bg-roi has-[:checked]:text-white">
                  <input type="checkbox" name="services" value={s} className="sr-only" />
                  {s}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}

      <label className="field sm:col-span-2">
        {kind === "devis" ? "Racontez-moi votre projet (couleurs, ambiance, inspirations…)" : "Votre message"}
        <textarea className="input" name="message" rows={5} aria-invalid={!!state?.errors?.message} aria-describedby="message-err" />
        {err("message")}
      </label>

      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button className="btn btn-roi" disabled={pending}>
          {pending ? "Envoi…" : kind === "devis" ? "Envoyer ma demande de devis" : "Envoyer"}
        </button>
        {state && !state.ok && (
          <p className="font-medium text-fuchsia" role="alert">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
