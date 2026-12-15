# Développement

## Prérequis

Node.js 20.19 ou plus récent.

## Commandes (depuis `score-app/`)

| Commande | Effet |
|---|---|
| `npm install` | Installer les dépendances |
| `npm run dev` | Serveur de développement (sans service worker) |
| `npm run dev -- --host` | Accessible depuis un téléphone sur le même Wi-Fi |
| `npm run test` | Tests Vitest |
| `npm run test:watch` | Tests en continu |
| `npm run typecheck` | Vérification TypeScript |
| `npm run lint` | ESLint |
| `npm run build` | Typecheck puis build dans `dist/` |
| `npm run preview` | Servir le build, PWA comprise |

## Tests

Les tests portent sur la logique pure (`core/`, `games/`) : moteurs, classement, équipes, stockage, session, écran allumé, règles des jeux. L'interface se vérifie à la main.

## Ce que `dev` ne montre pas

- La PWA : utiliser `npm run build` puis `npm run preview`.
- Sur un téléphone via `--host` (HTTP), ni la PWA ni l'écran allumé ne fonctionnent : il faut HTTPS.

## Content Security Policy

Le build ajoute à la page une balise `<meta>` qui n'autorise que les fichiers du site (`plugins/csp.ts`). Le script de thème d'`index.html` est autorisé par son empreinte, recalculée à chaque build.

- Charger une ressource externe (police, image, API) demande de l'ajouter à la politique.
- Les styles intégrés en HTML sont bloqués ; les styles posés par React ne le sont pas.
- Le serveur de développement n'applique pas la politique : vérifier avec `npm run preview`, console ouverte.

## Dépendances

`package.json` contient un `overrides` qui force une version récente de `glob` sous `workbox-build`, pour que `npm audit` reste propre. À retirer quand `vite-plugin-pwa` n'en aura plus besoin.
