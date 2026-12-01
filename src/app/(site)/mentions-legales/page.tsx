import type { Metadata } from "next";
import { Prose } from "@/components/Prose";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mentions légales" };

export default async function LegalPage() {
  const s = await getSettings();
  return (
    <Prose title="Mentions légales">
      <h2>Éditrice du site</h2>
      <p>
        Fleurs d&apos;Adélaïde, Elisabeth Ramé, [forme juridique : entreprise individuelle / micro-entreprise]
        <br />
        Adresse : {s.pickup_address}
        <br />
        SIRET : [numéro SIRET] · [TVA non applicable, art. 293 B du CGI, si micro-entreprise]
        <br />
        Contact : {s.contact_email || "[adresse e-mail]"} {s.phone && `· ${s.phone}`}
        <br />
        Directrice de la publication : Elisabeth Ramé
      </p>
      <h2>Hébergement</h2>
      <p>Vercel Inc. (vercel.com) [adresse postale à reprendre sur la page légale de Vercel]. Base de données hébergée par Supabase Inc. (supabase.com).</p>
      <h2>Propriété intellectuelle</h2>
      <p>Les photos et textes de ce site appartiennent à Fleurs d&apos;Adélaïde, sauf mention contraire. Toute reproduction sans autorisation est interdite.</p>
    </Prose>
  );
}
