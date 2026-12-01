import type { Metadata } from "next";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = { title: "Confidentialité" };

export default function PrivacyPage() {
  return (
    <Prose title="Politique de confidentialité">
      <h2>Données collectées</h2>
      <p>
        Nom, e-mail, téléphone, date de retrait, message de la carte et détails de votre commande ou demande. Ces données servent uniquement à préparer et
        suivre votre commande, et à vous répondre.
      </p>
      <h2>Paiement</h2>
      <p>Le paiement par carte est traité par Stripe. Fleurs d&apos;Adélaïde n&apos;a jamais accès à vos coordonnées bancaires.</p>
      <h2>Visuels générés</h2>
      <p>
        Le visuel d&apos;inspiration du configurateur est produit par un service d&apos;intelligence artificielle à partir de vos choix (fleurs, couleurs,
        style). Aucune donnée personnelle n&apos;est transmise pour cette génération.
      </p>
      <h2>Durée de conservation</h2>
      <p>[Durée à définir, par exemple 3 ans après la dernière commande], puis suppression.</p>
      <h2>Cookies</h2>
      <p>Le site n&apos;utilise pas de cookie publicitaire. Le panier est conservé dans votre navigateur. Un cookie technique sert uniquement à la connexion de l&apos;espace de gestion.</p>
      <h2>Vos droits</h2>
      <p>Vous pouvez demander l&apos;accès, la correction ou la suppression de vos données en écrivant à [adresse e-mail].</p>
    </Prose>
  );
}
