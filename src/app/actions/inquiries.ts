"use server";

import { db, isDbConfigured } from "@/lib/supabase/server";
import { esc, notifyFlorist } from "@/lib/email";
import { isEmail, str, type FormState } from "@/lib/validate";

export async function sendInquiry(_prev: FormState, fd: FormData): Promise<FormState> {
  // Champ piège anti-robots : invisible pour les humains.
  if (str(fd, "site_web")) return { ok: true, message: "Merci, votre message est bien parti !" };

  const kind = str(fd, "kind") === "devis" ? "devis" : "contact";
  const name = str(fd, "name", 120);
  const email = str(fd, "email", 200);
  const phone = str(fd, "phone", 40);
  const message = str(fd, "message", 4000);
  const errors: Record<string, string> = {};
  if (!name) errors.name = "Indiquez votre nom.";
  if (!isEmail(email)) errors.email = "Adresse e-mail invalide.";
  if (kind === "contact" && !message) errors.message = "Écrivez votre message.";

  const eventDate = str(fd, "event_date", 10);
  const guestsRaw = Number(str(fd, "guests", 6));
  const row = {
    kind,
    name,
    email,
    phone,
    message,
    event_type: str(fd, "event_type", 80),
    event_date: /^\d{4}-\d{2}-\d{2}$/.test(eventDate) ? eventDate : null,
    location: str(fd, "location", 200),
    guests: Number.isFinite(guestsRaw) && guestsRaw > 0 ? Math.round(guestsRaw) : null,
    services: fd.getAll("services").filter((s): s is string => typeof s === "string").slice(0, 20),
    budget: str(fd, "budget", 80),
  };
  if (kind === "devis" && !row.event_date) errors.event_date = "Indiquez la date de l'événement.";
  if (Object.keys(errors).length) return { ok: false, message: "Quelques champs sont à compléter.", errors };

  if (!isDbConfigured()) {
    return { ok: false, message: "Le site est en mode démonstration : les messages ne sont pas encore enregistrés." };
  }

  const { error } = await db().from("inquiries").insert(row);
  if (error) {
    console.error(error);
    return { ok: false, message: "Oups, l'envoi a échoué. Réessayez dans un instant." };
  }

  await notifyFlorist(
    kind === "devis" ? `Nouvelle demande de devis : ${row.event_type || "événement"}` : `Nouveau message de ${name}`,
    `<p><strong>${esc(name)}</strong> (${esc(email)}${phone ? `, ${esc(phone)}` : ""})</p>
     ${kind === "devis" ? `<p>${esc(row.event_type)} · ${esc(row.event_date ?? "")} · ${esc(row.location)} · ${row.guests ?? "?"} invités · budget : ${esc(row.budget || "non précisé")}</p><p>Prestations : ${esc(row.services.join(", ") || "-")}</p>` : ""}
     <p style="white-space:pre-line">${esc(message)}</p>`,
  );

  return {
    ok: true,
    message: kind === "devis" ? "Merci ! Elisabeth revient vers vous très vite avec une proposition." : "Merci, votre message est bien parti !",
  };
}
