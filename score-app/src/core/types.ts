/** Modèle commun à tous les jeux. Ce dossier ne dépend pas de React. */

export interface Player {
  id: string
  name: string
  /** Absent quand on joue sans équipes. */
  teamId?: string
}

export interface Team {
  id: string
  name: string
}

export type OptionValue = string | number | boolean
export type GameOptions = Record<string, OptionValue>

export interface Setup {
  players: Player[]
  /** Vide quand on joue sans équipes. */
  teams: Team[]
  options: GameOptions
}

/**
 * Une partie est la liste de ses événements : les scores sont recalculés à partir d'eux,
 * ce qui rend l'annulation gratuite.
 */
export type GameEvent =
  | { type: 'score'; playerId: string; delta: number }
  | RoundEvent

/** Les points d'une manche entière, tels que saisis (avant les règles du jeu). */
export interface RoundEvent {
  type: 'round'
  scores: Record<string, number>
  /** Le joueur qui a mis fin à la manche. */
  closerId?: string
  /** Décompte de fin de partie (lettres restantes au Scrabble, par exemple). */
  final?: boolean
}

export type Ranking = 'highest' | 'lowest'

export interface GameEngine<State = unknown> {
  init(setup: Setup): State
  /** Fonction pure. Retourne le même objet quand l'événement ne change rien. */
  apply(state: State, event: GameEvent, setup: Setup): State
  scores(state: State): Record<string, number>
  ranking(options: GameOptions): Ranking
  /** Score qui termine la partie, 0 s'il n'y en a pas. */
  goal(options: GameOptions): number
  isOver(state: State, setup: Setup): boolean
}
