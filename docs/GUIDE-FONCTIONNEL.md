# Guide fonctionnel — Vision 360

## 1. Boutique publique

- **Navigation dynamique par secteurs** (`/`, `/secteurs/:slug`, `/secteurs/:slug/:categorySlug`) : les secteurs et catégories affichés proviennent directement de la base de données et reflètent en temps réel les créations, renommages et désactivations de l'administrateur.
- **Catalogue & recherche** (`/catalogue`) : recherche plein texte française (`tsvector` PostgreSQL), filtres par secteur/catégorie/prix/attributs dynamiques, tri et pagination.
- **Fiche produit** (`/produits/:slug`) : sélection de variante, prix en FCFA (XOF), stock disponible en temps réel, attributs dynamiques, produits similaires et données structurées JSON-LD `Product`.
- **Panier persistant** (`/panier`) : fonctionne en mode invité (cookie sécurisé) ou connecté, contrôle la disponibilité stock, et fusionne automatiquement le panier invité lors de la connexion.
- **Pages institutionnelles** : `/contact`, `/cgv`, `/confidentialite`.

## 2. Checkout, paiements et téléchargements numériques

- **Commande invité ou connectée** (`/checkout`) : sélection de la zone de livraison à Dakar (frais fixes en XOF) pour les articles physiques ; livraison automatiquement gratuite et facultative pour les commandes 100 % numériques.
- **Moyens de paiement dynamiques** :
  - L'administrateur peut activer ou désactiver **Wave**, **Orange Money** et le **paiement à la livraison** dans `/admin/paiements`.
  - Si Wave et Orange Money sont désactivés, seul le **paiement à la livraison** est affiché sur le site et accepté par l'API.
  - Au MVP, Wave et Orange Money fonctionnent en mode simulé (`MockProvider`, interdit en production).
- **Confirmation et suivi** (`/commandes/:reference`) : les commandes invitées sont protégées par un jeton secret remis à la confirmation ; les commandes 100 % numériques passent immédiatement au statut `DELIVERED` après paiement et délivrent un lien de téléchargement temporaire à quota limité.

## 3. Espace client (`/compte`)

- Modification du profil (prénom, nom, téléphone).
- Carnet d'adresses de livraison à Dakar (ajout, adresse par défaut, suppression).
- Historique des commandes, détail des articles figés (snapshots) et téléchargement des fichiers numériques.
- Suppression de compte non destructive : anonymise le profil et supprime les adresses/sessions tout en conservant l'historique comptable des commandes.

## 4. Administration (`/admin`) et matrice des rôles

| Rôle              | Accès autorisés                                                                                                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SUPER_ADMIN`     | Tous les écrans : tableau de bord complet, secteurs, catégories/attributs, produits, stock, commandes, paiements (dont activation mobile money & encaissement COD), zones de livraison, utilisateurs & rôles. |
| `CATALOG_MANAGER` | Tableau de bord catalogue, secteurs, catégories & attributs, produits & variantes, lecture du stock.                                                                                                          |
| `LOGISTICS`       | Tableau de bord logistique, gestion du stock (réception, ajustement, mouvements), traitement des commandes (statuts & expéditions), zones de livraison, encaissement des paiements à la livraison (COD).      |
| `ACCOUNTANT`      | Tableau de bord finances, lecture des commandes, lecture et rapprochement des paiements, lecture produits/stock/livraisons.                                                                                   |
| `CUSTOMER`        | Aucun accès à l'administration (`403 Forbidden`).                                                                                                                                                             |
