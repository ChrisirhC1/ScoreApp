# Les jeux

## Comment chacun se compte

| Jeu | Joueurs | Saisie | Fin de partie |
|---|---|---|---|
| Points libres | 2 à 16, équipes possibles | ±1 et pavé, ou compteur de victoires | Objectif optionnel |
| Scrabble | 2 à 4 | Points à chaque coup, bonus +50 | « Terminer », puis lettres restantes |
| Domino | 2 à 4, équipes possibles | Gagnant de la manche et ses points | 100 par défaut |
| Uno | 2 à 10 | Gagnant de la manche, total ou carte par carte | 500 par défaut |
| Skyjo | 2 à 8 | Score de chacun, et qui a fini | 100, le plus bas gagne |

## Sources des règles

Chaque définition contient un résumé **rédigé par nous** et un lien (`rules.link`).

- Uno, Scrabble : notices Mattel. Celle du Scrabble est en anglais ; les valeurs des lettres françaises n'en viennent pas.
- Domino : notice de l'éditeur Schmidt Spiele. Il n'existe pas de règle officielle unique.
- Skyjo : livret français Magilano ; le lien mène à la page de l'éditeur.

Les noms des jeux sont des marques : on les cite en texte, sans logo officiel.

## Ajouter un jeu

Un jeu est un objet `GameDefinition` (`src/games/types.ts`). Les écrans sont génériques.

**1. Créer `src/games/mon-jeu/index.ts`**

```ts
import { createPointsEngine } from '../../core/engines/pointsEngine'
import { fr } from '../../i18n/fr'
import { WinnerRoundForm } from '../forms/WinnerRoundForm'
import { goalField, goalOf, roundInput } from '../shared'
import type { GameDefinition } from '../types'

const t = fr.games.monJeu

export const monJeu: GameDefinition = {
  id: 'mon-jeu',
  name: 'Mon jeu',
  icon: '🎲',
  hue: 52,
  tagline: t.tagline,
  players: { min: 2, max: 6 },
  teams: 'optional',
  options: [goalField(t.goal, 5000)],
  rules: { summary: t.rules },
  engine: createPointsEngine((options) => ({
    goal: goalOf(options),
    ranking: 'highest',
    allowNegative: false,
  })),
  input: () => roundInput(false),
  round: { Form: WinnerRoundForm, title: fr.round.title },
}
```

**2. Ajouter les textes** dans `src/i18n/fr.ts`, sous `games.monJeu`.

**3. L'ajouter à la liste** dans `src/games/registry.ts`.

C'est tout : la carte sur l'accueil, la préparation, la partie et le podium suivent.

## Les points d'extension

| Besoin | Champ |
|---|---|
| Réglages propres au jeu (choix, nombre, interrupteur) | `options` |
| Boutons rapides, pavé, bonus | `input` |
| Saisie par manche | `round` |
| Décompte à la fin | `finalRound` |
| Règle qui transforme les points d'une manche | `adjustRound` du moteur (voir `skyjo/doubleCloser.ts`) |
| Comptage qui n'est pas un cumul (grille de catégories, par exemple) | Écrire un autre `GameEngine` (`src/core/types.ts`) |

Formulaires de manche existants (`src/games/forms/`) :

- `WinnerRoundForm` : un gagnant qui marque des points ; avec `quickAdds`, il additionne des cartes
- `AllScoresRoundForm` : tous les joueurs marquent, négatifs compris
- `TileCountForm` : lettres restantes au Scrabble

Un nouveau type d'événement se déclare dans `src/core/types.ts` **et** dans la validation de `src/core/session/session.ts`, sinon la partie sauvegardée sera ignorée.
