# Architecture

## Dossiers

```
score-app/src/
├── main.tsx          Point d'entrée
├── app/              Routeur, magasins branchés sur le téléphone, bandeau de mise à jour
├── core/             Logique pure, sans React : moteurs, session, classement, stockage
├── games/            Un dossier par jeu, le registre, les formulaires de manche
├── features/         Un dossier par écran
├── ui/               Composants partagés (dialogue, pavé, titre, thème)
├── styles/           tokens.css (variables) et base.css (styles communs)
└── i18n/fr.ts        Tous les textes
```

## Dépendances entre couches

```
features ──► games ──► core
    │          │
    └──────────┴──► ui, i18n
```

`core/` ne dépend de rien d'autre et ne connaît ni React ni les jeux. C'est là que sont les tests.

## Écrans

| Route | Écran | Dossier |
|---|---|---|
| `#/` | Accueil : reprise et choix du jeu | `features/home` |
| `#/game/:gameId` | Fiche du jeu : règles et lien | `features/rules` |
| `#/setup/:gameId` | Joueurs, équipes, réglages de la partie | `features/setup` |
| `#/play` | Partie en cours | `features/play` |
| `#/result` | Podium, revanche, correction | `features/summary` |
| `#/settings` | Réglages de l'application | `features/settings` |

Le routeur est un `HashRouter` : GitHub Pages ne sait pas renvoyer `index.html` pour une route inconnue, un rechargement donnerait une 404.

`#/play` et `#/result` redirigent d'eux-mêmes selon l'état de la partie.

## Cycle d'une partie

```
SetupPage ── sessionStore.start(gameId, setup)
                     │
PlayPage  ── sessionStore.play(event)   écrit aussitôt dans le téléphone
          ── sessionStore.undo()        retire le dernier événement
          ── sessionStore.finish()
                     │
SummaryPage ── rematch()   mêmes joueurs, scores à zéro
            ── reopen()    reprendre pour corriger
            ── discard()   nouveau jeu
```

Les scores ne sont jamais stockés : chaque écran les recalcule avec `replay(engine, session)`.

## Équipes

Les points sont notés **par joueur** ; le total d'une équipe est la somme. L'objectif et le classement portent sur les totaux d'équipe (`core/standings.ts`).

Les identifiants d'équipe (`t1`, `t2`…) restent contigus : on n'ajoute et ne retire que la dernière.
