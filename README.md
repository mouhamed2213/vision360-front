# Vision 360 — Frontend

Interface web de la plateforme e-commerce **Vision 360** (Sénégal, XOF, français).

## Prérequis

- Node.js >= 22 (recommandé : 24)

## Installation locale

```bash
cp .env.example .env
npm install
npm run dev
```

L'application démarre par défaut sur `http://localhost:5173`.

## Scripts disponibles

- `npm run dev` : démarre le serveur Vite en mode développement
- `npm run build` : génère le build de production dans `dist/`
- `npm run preview` : prévisualise le build de production
- `npm run lint` : vérifie les règles ESLint
- `npm run format:check` : vérifie le formatage Prettier
- `npm run typecheck` : vérifie les types TypeScript
- `npm test` : exécute la suite de tests Vitest
