import type { Metadata } from "next";
import { Prose } from "@/components/Prose";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Conditions générales de vente" };

export default async function CgvPage() {
  const s = await getSettings();
  return (
    <Prose title="Conditions générales de vente">
      <h2>1. Objet</h2>
      <p>
        Les présentes conditions s&apos;appliquent aux commandes passées sur ce site auprès de Fleurs d&apos;Adélaïde (Elisabeth Ramé, SIRET [numéro]) :
        créations de la boutique et compositions personnalisées.
      </p>
      <h2>2. Commandes de la boutique</h2>
      <p>Les prix sont indiqués en euros TTC. La commande est validée après choix du créneau de retrait et du mode de paiement.</p>
      <h2>3. Compositions personnalisées</h2>
      <p>
        Le configurateur affiche une fourchette de prix et un visuel d&apos;inspiration, non contractuels. La fleuriste étudie la demande, peut proposer des
        ajustements selon les arrivages, puis confirme un prix définitif. La commande n&apos;est ferme qu&apos;après acceptation de ce prix par le client.
      </p>
      <h2>4. Paiement</h2>
      <ul>
        <li>En ligne par carte bancaire (paiement sécurisé par Stripe), ou</li>
        <li>en espèces lors du retrait à l&apos;atelier.</li>
      </ul>
      <h2>5. Retrait</h2>
      <p>
        Les commandes sont à retirer à l&apos;atelier ({s.pickup_address}) sur le créneau choisi. Aucune livraison n&apos;est proposée pour le moment. Une
        commande non retirée [dans un délai de …] reste due.
      </p>
      <h2>6. Fleurs naturelles</h2>
      <p>
        Les fleurs sont des produits naturels et de saison : une fleur peut être remplacée par une variété équivalente, dans le respect des couleurs et du
        style choisis.
      </p>
      <h2>7. Droit de rétractation</h2>
      <p>
        [À faire valider] Conformément au Code de la consommation, le droit de rétractation ne s&apos;applique pas aux biens confectionnés selon les
        spécifications du client ou nettement personnalisés, ni aux biens susceptibles de se détériorer ou de se périmer rapidement, comme les fleurs
        fraîches.
      </p>
      <h2>8. Annulation</h2>
      <p>[Conditions d&apos;annulation à définir : par exemple, annulation gratuite jusqu&apos;à 48 h avant le retrait.]</p>
      <h2>9. Réclamations et médiation</h2>
      <p>Pour toute réclamation : {s.contact_email || "[adresse e-mail]"}. Médiateur de la consommation : [nom et coordonnées du médiateur].</p>
    </Prose>
  );
}
