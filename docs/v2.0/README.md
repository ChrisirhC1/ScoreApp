# ScoreApp 2.0

Compteur de points pour les jeux de société. On choisit un jeu, on ajoute les joueurs, et le téléphone qui a lancé la partie note les points.

Tout se passe dans le navigateur : ni serveur, ni base de données, ni compte.

## Table des matières

| Fichier | Contenu |
|---|---|
| [architecture.md](./architecture.md) | Dossiers, couches, écrans, cycle d'une partie |
| [jeux.md](./jeux.md) | Comment se compte chaque jeu, et comment en ajouter un |
| [donnees.md](./donnees.md) | Événements, stockage local, hors ligne |
| [theme.md](./theme.md) | Couleurs, styles, accessibilité |
| [developpement.md](./developpement.md) | Commandes et tests |

## Fonctionnalités

- **Cinq jeux** : Points libres, Scrabble, Domino, Uno, Skyjo
- **Joueurs et équipes** : 2 à 6 équipes, mélange, derniers noms proposés
- **Saisie adaptée** : boutons rapides, pavé numérique, saisie par manche
- **Annuler** la dernière action, corriger un score
- **Reprise** d'une partie après fermeture ou verrouillage
- **Podium**, revanche, correction après la fin
- **Application installable**, utilisable hors ligne
- **Écran allumé** pendant une partie
- **Thème** sombre ou clair

## Choix assumés

- **Aucun historique de parties** : on joue, puis on oublie. Seuls la partie en cours, les derniers noms et les réglages sont gardés.
- **Français seulement**, avec les textes regroupés dans `i18n/fr.ts`.
- Les données de la version 1.0 sont ignorées.

## Stack

| Outil | Rôle |
|---|---|
| React 18 + TypeScript 5.9 | Interface |
| Vite 6 | Serveur de développement et build |
| React Router 7 (`HashRouter`) | Navigation |
| vite-plugin-pwa | Installation et hors ligne |
| Vitest 4 | Tests |
| react-confetti | Podium et easter egg |
| CSS maison | Styles, sans bibliothèque de composants |
