# Fleurs d'Adélaïde — site de la boutique

Site d'Elisabeth Ramé, fleuriste événementiel en Bretagne : boutique en ligne, configurateur de bouquet avec visuel généré, devis événements, panier, paiement (carte ou espèces au retrait) et espace de gestion.

**Stack** : Next.js 16 (App Router) · Tailwind CSS 4 · Supabase (Postgres + stockage + connexion) · Stripe Checkout · Vercel AI Gateway (images) · Resend (e-mails, facultatif).

## Ce qu'il y a dedans

| Page | Rôle |
|---|---|
| `/` | Accueil coloré, coups de cœur, accès aux 3 parcours |
| `/boutique`, `/boutique/[slug]` | Créations à prix fixe, tailles, ajout au panier |
| `/creer` | Configurateur en 9 étapes : occasion, pour qui, style et taille, fraîches/séchées, couleurs, fleurs, feuillage, finitions, visuel IA, petit mot, retrait. Affiche une **fourchette** de prix |
| `/demande/[token]` | Suivi d'une composition perso : la cliente valide le prix confirmé, paie en ligne ou en espèces au retrait |
| `/panier`, `/commande`, `/commande/[token]` | Panier, choix du créneau de retrait, paiement Stripe ou espèces, suivi |
| `/mariages-evenements` | Offre mariage + formulaire de devis détaillé |
| `/realisations`, `/a-propos`, `/contact` | Galerie, présentation, créneaux et formulaire de contact |
| `/mentions-legales`, `/cgv`, `/confidentialite` | Modèles à compléter (éléments entre crochets) |
| `/admin` | Espace Elisabeth : retraits du jour, commandes, compositions à chiffrer, devis/messages, produits + photos, fleurs disponibles, grille de prix, galerie, horaires et fermetures |

### Le parcours « composition personnalisée »
1. La cliente compose son bouquet et voit une fourchette (type × taille + supplément fleurs premium + finitions).
2. Elle envoie la demande (rien n'est débité).
3. Elisabeth fixe le prix définitif dans `/admin/demandes/…` → la cliente reçoit un e-mail avec le lien.
4. La cliente valide : paiement en ligne (Stripe) ou espèces au retrait.

## Mode démo
Sans variables Supabase, le site s'affiche avec le **catalogue provisoire** (`src/data/catalogue.json`) et un bandeau « mode démonstration » ; les commandes ne sont pas enregistrées.

```bash
npm install
npm run dev   # http://localhost:3000
```

## Mise en ligne (≈ 30 min)

1. **Supabase** : créer un projet, puis dans l'éditeur SQL exécuter dans l'ordre
   `supabase/migrations/001_init.sql`, `002_storage.sql`, `003_annonce.sql`, puis `supabase/seed.sql`.
2. **Compte d'Elisabeth** : Supabase › Authentication › Users › *Add user* (e-mail + mot de passe), et mettre cet e-mail dans `ADMIN_EMAILS`.
3. **Vercel** : importer le dépôt, renseigner les variables de `.env.example`, déployer.
4. **Stripe** (paiement carte) : récupérer la clé secrète ; créer un webhook vers `https://<site>/api/stripe/webhook` sur l'événement `checkout.session.completed`, et copier son secret dans `STRIPE_WEBHOOK_SECRET`. Commencer en mode test (`sk_test_…`).
5. **Visuels IA (gratuit)** : créer un compte Cloudflare, récupérer l’Account ID et un jeton API avec la permission « Workers AI », puis renseigner `CLOUDFLARE_ACCOUNT_ID` et `CLOUDFLARE_API_TOKEN`. Le quota gratuit de Cloudflare (10 000 « neurons » par jour) couvre largement l’usage ; les limites `VISUAL_MAX_PER_DAY` et `VISUAL_GLOBAL_MAX_PER_DAY` évitent de le dépasser. (Alternative payante : Vercel AI Gateway avec `AI_GATEWAY_API_KEY`.)
6. **E-mails** (facultatif mais conseillé) : compte Resend + domaine vérifié (une fois le nom de domaine acheté), puis `RESEND_API_KEY`, `EMAIL_FROM`, `NOTIFY_EMAIL`.
7. **Nom de domaine** : l'ajouter dans Vercel › Domains et mettre à jour `NEXT_PUBLIC_SITE_URL`.

## Remplacer le contenu provisoire
- **Produits et photos** : `/admin/produits` (une photo remplace automatiquement l'illustration).
- **Fleurs de saison** : `/admin/catalogue` (bouton « Marquer indisponible »).
- **Prix du configurateur** : `/admin/compositions`.
- **Adresse, téléphone, créneaux, fermetures, texte « À propos »** : `/admin/reglages`.
- **Mentions légales / CGV** : compléter les crochets dans `src/app/(site)/mentions-legales` et `src/app/(site)/cgv`, puis faire relire.

Pour régénérer `supabase/seed.sql` après modification du catalogue JSON : `node scripts/generate-seed.mjs`.

## Sécurité
- Toutes les lectures/écritures passent par le serveur avec la clé `service_role` (jamais envoyée au navigateur) ; RLS est activé sans politique publique.
- Les prix sont recalculés côté serveur (panier et fourchette).
- Chaque page et action de `/admin` vérifie la session et la liste `ADMIN_EMAILS`.
