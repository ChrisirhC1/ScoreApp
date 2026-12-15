# Données et hors ligne

## Une partie

```ts
interface Session {
  gameId: string
  setup: { players: Player[]; teams: Team[]; options: GameOptions }
  events: GameEvent[]
  finished: boolean
}

type GameEvent =
  | { type: 'score'; playerId: string; delta: number }
  | { type: 'round'; scores: Record<string, number>; closerId?: string; final?: boolean }
```

Les événements contiennent les points **tels que saisis**. Les règles du jeu (zéro plancher, doublement du Skyjo) sont appliquées au moment du calcul. Annuler revient à retirer le dernier événement.

## localStorage

| Clé | Contenu |
|---|---|
| `scoreapp:currentGame` | La partie en cours |
| `scoreapp:recentPlayers` | Les 12 derniers noms |
| `scoreapp:settings` | `{ keepAwake }` |
| `theme` | `dark` ou `light` |

Les trois premières sont enveloppées dans `{ version, data }` (`core/storage/storage.ts`).

- Une version différente, un JSON corrompu ou une forme inattendue : la valeur est **ignorée**, sans erreur.
- Stockage bloqué ou plein : l'app continue, et la partie affiche un avertissement.
- Il n'y a pas de migration : changer `SCHEMA_VERSION` abandonne les sauvegardes existantes.

`localStorage` est synchrone : l'écriture est finie avant que le téléphone ne se verrouille.

Sur iPhone, Safari peut effacer les données d'un site non visité pendant environ 7 jours. Une app installée sur l'écran d'accueil y échappe.

Les données sont liées à l'adresse du site.

## Hors ligne et mises à jour

`vite-plugin-pwa` génère le service worker, **uniquement dans le build de production**.

- Les fichiers de l'app sont mis en cache à la première visite.
- Une nouvelle version est téléchargée en arrière-plan, puis un bandeau propose « Mettre à jour » (`app/UpdateBanner.tsx`). Rien ne se recharge tout seul en pleine partie.

## Réglages

| Action | Effet |
|---|---|
| Vider le cache | Retélécharge l'app. Les données sont gardées. Refusé si le serveur est injoignable. |
| Effacer mes données | Supprime partie, derniers noms et réglages. Le thème est conservé. |

« Vider le cache » ne touche que le service worker et les caches de ScoreApp : sur `github.io`, d'autres sites partagent la même origine.

## Écran allumé

`core/wakeLock.ts` utilise la Screen Wake Lock API pendant une partie, et reprend le verrou quand on revient sur la page. Il faut HTTPS (ou `localhost`). Si le navigateur refuse, le téléphone suit ses propres réglages.
