---
type: design
statut: valide
---

# Direction design — anti « IA slop »

Exigence majeure du projet : l'interface doit ressembler à un produit conçu par des designers, pas à un écran généré. On utilise la skill **unslop** ([github.com/heydamir/unslop](https://github.com/heydamir/unslop), licence CC BY 4.0, auteur Damir Sokolovsky : garder le crédit si des fichiers sont copiés dans le dépôt).

## Ce qu'est unslop (et ce qu'il n'est pas)

Une skill pour Google Antigravity (aussi Claude Code et Codex) qui **audite** un écran existant, **propose une direction** tirée du produit, puis corrige par passes : espacement, couleur, icônes, textes, typographie, mise en page, détails, visuels, mouvement. Elle propose la direction avant de modifier quoi que ce soit. Elle ne remplace pas un système de design : elle sert à le trouver et à nettoyer chaque écran.

## Installation (une fois, par le propriétaire)

Pour Antigravity, par projet (recommandé, pour que la skill soit dans le dépôt front) :

```
git clone https://github.com/heydamir/unslop
mkdir -p vision360-front/.agents/skills && cp -r unslop/skills/unslop vision360-front/.agents/skills/
```

Ou pour tous les projets : copier dans `~/.gemini/config/skills/`. Vérifier dans Antigravity que la skill est détectée. Facultatif (vidéo et captures d'un site en ligne) : `npm install -D playwright && npx playwright install chromium`.

## Méthode (obligatoire)

1. **Étape E4** : construire un premier jet du système de design et des écrans clés à partir de ce document.
2. Lancer unslop sur **chaque écran clé** : accueil, secteur, liste de produits, fiche produit, panier, checkout, confirmation, compte, tableau d'administration, tableau de commandes. Laisser l'audit et la direction s'afficher **avant** les modifications, et les consigner dans [[07-Journal/Journal]].
3. Figer le résultat dans la section « Système de design » ci-dessous (couleurs, typographie, échelle, composants).
4. Chaque nouvel écran ensuite : construire avec les tokens, puis repasser unslop avant de merger.
5. **Validation humaine** à la fin de E4 avant de développer toutes les pages.

## Visuels

Montrer le produit réel : photos produits sur Cloudinary, interface elle-même. Pas d'illustrations génériques, pas de blobs. Si un visuel généré est envisagé, unslop montre le prompt et demande avant tout coût : l'écrire dans les questions ouvertes et attendre l'accord.

## Interdits (rappel)

Dégradés sans justification, blobs décoratifs, glassmorphism, ombres partout, rayons exagérés, animations gratuites, icônes décoratives, grandes zones vides, titres démesurés, tout-en-cartes, couleurs hors palette, boutons incohérents, faux avis et faux chiffres.

## Principes de produit

- **Mobile first** : le catalogue, les filtres (tiroir), le panier et le checkout sont pensés pour le téléphone d'abord, au pouce, avec un réseau moyen.
- **Prix lisibles** : « 12 500 FCFA », séparateur d'espace, jamais de décimales.
- **Navigation par secteur** claire, secteurs construits depuis la base.
- **Checkout court** : invité par défaut, un écran par décision, erreurs en clair.
- **États** : chargement, vide, erreur et confirmation sur chaque écran et chaque action.
- **Accessibilité** : contrastes WCAG AA, clavier, focus visible, labels, `alt` sur les images, ARIA seulement si nécessaire.
- **Performance** : images à la bonne taille, polices limitées (2 maximum, `font-display: swap`).

## Système de design (validé en E4)

- **Direction unslop** :
  - Produit : Boutique en ligne sénégalaise multi-secteurs (Mode, Maison, High-tech, Alimentation) pensée mobile-first en FCFA, livraison à Dakar ou téléchargement numérique immédiat.
  - Caractère : `chaleureux, direct, fiable`.
  - Univers : Marché contemporain de Dakar au soleil du matin (sable clair, ivoire, encre brun-charbon, accent terre cuite) ; rampe neutre graphite claire pour l'administration.
  - Signature : Filet actif terre cuite 3 px sur la navigation/sélection + formatage tabulaire `12 500 FCFA` sans décimales.
- **Palette (variables Tailwind dans `src/index.css`)** :
  - Boutique (rampe chaude) : fond `--color-bg` `#f7f4ee`, surface `--color-surface` `#fdfbf7`, relevé `--color-raised` `#efe9df`, bordure hairline `rgba(31, 27, 22, 0.10)`, bordure forte `rgba(31, 27, 22, 0.18)`, texte primaire `#1f1b16`, secondaire `#5e554a`, discret `#70675c`.
  - Accent unique : terre cuite `--color-accent` `#b44a27` (hover `#993c1e`, fond doux `#f6e7e0`, encre `#7c2f16`, contraste > 5,4:1 sur texte clair).
  - Sémantique : succès `#16794b` / `#e7f5ee`, erreur `#c62828` / `#fdecec`, attention `#9a5b13` / `#fdf3e4`.
  - Administration (rampe neutre graphite) : fond `#fafafa`, surface `#ffffff`, relevé `#f4f4f5`, bordure `rgba(23, 23, 23, 0.09)`, textes `#171717` / `#525252` / `#737373`.
- **Typographie et échelle** : `DM Sans` (400, 500, 600) pour l'interface ; `Newsreader` (400, 500) uniquement pour les grands titres de page et le héros (`font-display: swap`). Chiffres en `tabular-nums`, casse de phrase partout (aucun `uppercase` tracké, aucun italique d'emphase, aucun poids 700–900).
- **Espacements et grille** : base stricte 4 px (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64`), conteneur boutique `max-w-7xl` (`1280 px`), shell admin `1440 px` avec sidebar `256 px`.
- **Rayons, bordures, ombres** : badge `6 px`, contrôle/bouton/champ `8 px`, carte `12 px`, panneau/tiroir `16 px` ; ombres neutres minimales (`--shadow-xs`, `--shadow-float`).
- **Boutons, champs, états** : `Button` (`primary`, `secondary`, `ghost`, `destructive`), `Input` (label, erreur `role="alert"`, hint, focus visible `2px solid var(--color-accent)`), `Badge`, `Price`, `StateBlock` (`loading`, `empty`, `error`, `success`). Courbe de transition unique `cubic-bezier(0.22, 1, 0.36, 1)` (150 ms, propriétés ciblées uniquement).
- **Icônes** : `lucide-react` uniquement, `16–18 px`, `strokeWidth={1.5}`, couleur texte secondaire/discret, zéro emoji.
- **Breakpoints** : mobile d'abord (`< 640px`), `sm` (`640px`), `md` (`768px`), `lg` (`1024px` — navigation horizontale / sidebar), `xl` (`1280px`).
  Les valeurs sont exprimées en variables Tailwind (thème) et dans `components/ui`. Aucun style « en dur » dans les pages.
