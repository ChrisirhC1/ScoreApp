import { standings } from '../standings'
import type { GameEngine, GameOptions, Ranking, RoundEvent } from '../types'

export interface PointsRules {
  goal: number
  ranking: Ranking
  allowNegative: boolean
  /** Corrige les points d'une manche selon les règles du jeu (doublement au Skyjo). */
  adjustRound?: (round: RoundEvent) => Record<string, number>
}

export type PointsState = Record<string, number>

/**
 * Moteur générique « on cumule des points ». Un jeu simple n'a qu'à traduire
 * ses options en règles : score à atteindre, sens du classement, négatifs.
 */
export function createPointsEngine(
  rules: (options: GameOptions) => PointsRules,
): GameEngine<PointsState> {
  return {
    init: (setup) => Object.fromEntries(setup.players.map((p) => [p.id, 0])),

    apply(state, event, setup) {
      const { allowNegative, adjustRound } = rules(setup.options)
      const gains =
        event.type === 'score'
          ? { [event.playerId]: event.delta }
          : (adjustRound?.(event) ?? event.scores)

      let next = state
      for (const [playerId, gain] of Object.entries(gains)) {
        const current = state[playerId]
        if (current === undefined) continue

        const total = allowNegative ? current + gain : Math.max(0, current + gain)
        // Une manche compte même si personne ne marque ; un « +0 » isolé, non.
        if (total !== current || event.type === 'round') next = { ...next, [playerId]: total }
      }

      return next
    },

    scores: (state) => state,
    ranking: (options) => rules(options).ranking,
    goal: (options) => rules(options).goal,

    isOver(state, setup) {
      const { goal, ranking } = rules(setup.options)
      return goal > 0 && standings(setup, state, ranking).some((s) => s.total >= goal)
    },
  }
}
