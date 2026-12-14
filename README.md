# Vision 360 — Frontend Boutique & Administration

Interface React 19 + TypeScript + Tailwind CSS v4 de la plateforme e-commerce multi-secteurs **Vision 360** (Sénégal, prix entiers en **FCFA / XOF**, français).

## Prérequis

- Node.js **>= 22** (CI testée sur Node 24)
- **pnpm** (`corepack enable` ou `pnpm@12`)
- API backend `vision360-back` démarrée (par défaut sur `http://localhost:3000/api/v1`)

## Installation et démarrage en local

```bash
# 1. Installer les dépendances
pnpm install

# 2. Copier la configuration
cp .env.example .env

# 3. Démarrer le serveur de développement Vite
pnpm dev
```

L'application est accessible sur `http://localhost:5173`.

### Variables d'environnement (`.env`)

| Variable        | Défaut                         | Rôle                                           |
| --------------- | ------------------------------ | ---------------------------------------------- |
| `VITE_API_URL`  | `http://localhost:3000/api/v1` | URL de base de l'API backend Vision 360        |
| `VITE_SITE_URL` | `http://localhost:5173`        | URL publique du site (SEO, balises canoniques) |

## Commandes utiles

| Commande                | Rôle                                                                   |
| ----------------------- | ---------------------------------------------------------------------- |
| `pnpm dev`              | Serveur de développement Vite (inclut le proxy `/api` vers `:3000`)    |
| `pnpm run tunnel`       | Ouvre un tunnel HTTPS temporaire via `cloudflared` (démo client)       |
| `pnpm run lint`         | Vérifie ESLint                                                         |
| `pnpm run format:check` | Vérifie Prettier                                                       |
| `pnpm run typecheck`    | Vérifie les types TypeScript (`tsc --noEmit`)                          |
| `pnpm test`             | Exécute les tests unitaires/composants (Vitest + Testing Library)      |
| `pnpm run test:e2e`     | Exécute les 9 parcours critiques de bout en bout (Playwright Chromium) |
| `pnpm run build`        | Build de production dans `dist/`                                       |

### Lancer les tests de bout en bout (Playwright)

1. Installer Chromium (une seule fois) : `pnpm exec playwright install chromium`.
2. Démarrer `vision360-back` (avec base PostgreSQL seedée) sur `http://localhost:3001` (ou `3000`).
3. Exécuter :
   ```bash
   E2E_API_URL=http://localhost:3001/api/v1 \
   VITE_API_URL=http://localhost:3001/api/v1 \
   E2E_ADMIN_EMAIL=admin@vision360.sn \
   E2E_ADMIN_PASSWORD='AdminVision360!2026' \
   pnpm run test:e2e
   ```

## Déploiement

### Option 1 : Docker + Nginx (inclus)

```bash
docker build \
  --build-arg VITE_API_URL=https://api.vision360.sn/api/v1 \
  --build-arg VITE_SITE_URL=https://vision360.sn \
  -t vision360-front:latest .

docker run --rm -p 8080:80 vision360-front:latest
```

`nginx.conf` gère le routage SPA (`try_files $uri $uri/ /index.html`), le cache long des assets versionnés et les en-têtes de sécurité HTTP.

### Option 2 : Vercel / Netlify / Cloudflare Pages

- Commande de build : `npm run build`
- Dossier de sortie : `dist`
- Variables d'environnement : `VITE_API_URL` et `VITE_SITE_URL`
- Redirection SPA : rediriger toutes les routes vers `/index.html`.

## Documentation & spécifications

| Document                                               | Contenu                                                                            |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| [docs/SPECIFICATIONS.md](docs/SPECIFICATIONS.md)       | Spécifications techniques frontend (architecture, design system, routes, sécurité) |
| [docs/GUIDE-FONCTIONNEL.md](docs/GUIDE-FONCTIONNEL.md) | Guide fonctionnel (boutique, paiements & toggle mobile money, rôles admin)         |
| [docs/specs/](docs/specs/)                             | Cahier des charges, direction design, contrat API et sécurité                      |
