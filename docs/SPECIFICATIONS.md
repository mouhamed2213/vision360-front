# Spécifications techniques — Vision 360 Frontend

Ce document décrit l'architecture, le design system, les routes et la stratégie de tests de l'application frontend **Vision 360** (`vision360-front`).
Les spécifications produit, design et sécurité de référence sont versionnées dans [docs/specs/](specs/).

## 1. Stack technique

- **Framework** : React 19 + TypeScript strict + Vite 6.
- **Routage** : React Router v7 avec chargement paresseux (`React.lazy` + `Suspense`) sur toutes les pages.
- **État serveur** : TanStack Query v5 (`@tanstack/react-query`), `credentials: 'include'` pour les cookies sécurisés.
- **Formulaires & validation** : React Hook Form + Zod v4 (`@hookform/resolvers`).
- **Styles & icônes** : Tailwind CSS v4 (tokens CSS dans `src/index.css`) + `lucide-react`.
- **Tests** : Vitest + Testing Library (unitaires/composants) + Playwright Chromium (9 parcours critiques E2E).

## 2. Direction design (figée)

Source complète : [docs/specs/02-direction-design.md](specs/02-direction-design.md).

- **Palette boutique** : Light Warm (`#f7f4ee` fond, `#fdfbf7` surface, `#1c1917` encre, `#b44a27` accent terracotta).
- **Palette administration** : neutral graphite sobre et lisible (`--color-admin-*`).
- **Typographie** : `Newsreader` (titres éditoriaux) + `DM Sans` (interface, prix `tabular-nums`).
- **Accessibilité** : lien d'évitement clavier vers `#main-content`, focus visibles, rôles ARIA (`radiogroup`, `alert`, `status`), contraste vérifié.

## 3. Carte des routes

### Boutique publique (`StoreLayout`)

- `/` : Accueil (secteurs dynamiques + produits mis en avant)
- `/secteurs/:slug` et `/secteurs/:slug/:categorySlug` : Pages secteur et catégorie
- `/catalogue` : Catalogue filtrable (recherche plein texte, secteur, catégorie, prix, tri, pagination)
- `/produits/:slug` : Fiche produit complète (variantes, stock temps réel, attributs dynamiques, JSON-LD `Product`)
- `/panier` : Panier invité ou connecté
- `/checkout` : Finalisation de commande (zones Dakar, moyens de paiement activés dynamiquement via `GET /payments/methods`)
- `/commandes/:reference` : Confirmation et suivi de commande (propriétaire ou jeton invité `?token=`)
- `/compte` : Espace client (profil, adresses, historique, téléchargements numériques, suppression non destructive)
- `/connexion`, `/inscription`, `/mot-de-passe-oublie` : Parcours d'authentification
- `/contact`, `/cgv`, `/confidentialite` : Pages institutionnelles

### Administration (`AdminLayout`)

- `/admin` : Tableau de bord filtré selon le rôle connecté (`GET /admin/dashboard`)
- `/admin/secteurs` : Gestion des secteurs
- `/admin/categories` : Catégories hiérarchiques et définitions d'attributs dynamiques
- `/admin/produits` : Produits physiques/numériques, variantes, attributs, upload Cloudinary
- `/admin/stock` : Niveaux de stock, réceptions, ajustements, journal des mouvements
- `/admin/commandes` : Commandes, transitions de statut, suivi expéditions
- `/admin/paiements` : Activation/désactivation Wave, Orange Money et paiement à la livraison + encaissement COD
- `/admin/livraisons` : Zones de livraison à Dakar et frais XOF
- `/admin/utilisateurs` : Gestion des comptes et attribution des rôles (`SUPER_ADMIN`)

## 4. Sécurité frontend

- Aucun jeton stocké dans `localStorage` ou `sessionStorage` : sessions exclusivement en cookies `HttpOnly; Secure; SameSite=Strict`.
- Échappement XSS systématique (`<` → `\u003c` dans le JSON-LD `SeoHead.tsx`).
- En-têtes HTTP de sécurité configurés dans [nginx.conf](../nginx.conf) pour le déploiement Docker.

## 5. Références documentaires

- Guide fonctionnel : [docs/GUIDE-FONCTIONNEL.md](GUIDE-FONCTIONNEL.md)
- Cahier des charges : [docs/specs/01-cahier-des-charges.md](specs/01-cahier-des-charges.md)
- Direction design : [docs/specs/02-direction-design.md](specs/02-direction-design.md)
- Contrat API : [docs/specs/03-api.md](specs/03-api.md)
- Sécurité & matrice RBAC : [docs/specs/04-securite.md](specs/04-securite.md)
