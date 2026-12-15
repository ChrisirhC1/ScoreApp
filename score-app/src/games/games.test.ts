import { describe, expect, it } from 'vitest'
import { replay } from '../core/session/session'
import { standings } from '../core/standings'
import type { GameEvent, Setup } from '../core/types'
import { tileCount } from './forms/tileCount'
import { defaultOptions, findGame, GAMES } from './registry'
import { doubleCloser } from './skyjo/doubleCloser'

const players = [
  { id: 'p1', name: 'Alice' },
  { id: 'p2', name: 'Bob' },
  { id: 'p3', name: 'Chloé' },
]

/** Rejoue une partie avec les réglages par défaut du jeu. */
function play(gameId: string, events: GameEvent[]) {
  const game = findGame(gameId)!
  const setup: Setup = { players, teams: [], options: defaultOptions(game) }
  const state = replay(game.engine, { gameId, setup, events, finished: false })

  return {
    scores: game.engine.scores(state),
    over: game.engine.isOver(state, setup),
    table: standings(setup, game.engine.scores(state), game.engine.ranking(setup.options)),
  }
}

const round = (scores: Record<string, number>, closerId?: string): GameEvent => ({
  type: 'round',
  scores,
  closerId,
})

describe('registre', () => {
  it('a des identifiants uniques et des réglages aux clés uniques', () => {
    expect(new Set(GAMES.map((g) => g.id)).size).toBe(GAMES.length)
    for (const game of GAMES) {
      expect(new Set(game.options.map((o) => o.key)).size).toBe(game.options.length)
    }
  })
})

describe('Skyjo', () => {
  const closing = (scores: Record<string, number>) =>
    doubleCloser({ type: 'round', scores, closerId: 'p1' }).p1

  it.each([
    ['strictement le plus bas', { p1: 5, p2: 6, p3: 9 }, 5],
    ['égalité avec un autre', { p1: 5, p2: 5, p3: 9 }, 10],
    ['battu', { p1: 8, p2: 3, p3: 9 }, 16],
    ['score nul', { p1: 0, p2: -2, p3: 9 }, 0],
    ['score négatif', { p1: -1, p2: -4, p3: 9 }, -1],
  ])('doublement : %s', (_label, scores, expected) => {
    expect(closing(scores)).toBe(expected)
  })

  it('s’arrête à 100 et fait gagner le plus petit score', () => {
    const result = play('skyjo', [
      round({ p1: 60, p2: 10, p3: -2 }, 'p3'),
      round({ p1: 45, p2: 12, p3: 30 }, 'p2'),
    ])

    expect(result.scores).toEqual({ p1: 105, p2: 22, p3: 28 })
    expect(result.over).toBe(true)
    expect(result.table[0]!.name).toBe('Bob')
  })
})

describe('Uno', () => {
  it('cumule les manches gagnées jusqu’à 500', () => {
    const before = play('uno', [round({ p1: 300 }, 'p1'), round({ p2: 90 }, 'p2')])
    expect(before.over).toBe(false)

    const after = play('uno', [round({ p1: 300 }, 'p1'), round({ p1: 210 }, 'p1')])
    expect(after.over).toBe(true)
    expect(after.scores.p1).toBe(510)
  })
})

describe('Domino', () => {
  it('s’arrête à 100 par défaut', () => {
    expect(play('domino', [round({ p2: 101 }, 'p2')]).over).toBe(true)
  })
})

describe('Scrabble', () => {
  const turn = (playerId: string, delta: number): GameEvent => ({ type: 'score', playerId, delta })

  it('retire les lettres restantes et les donne à celui qui a fini', () => {
    const result = play('scrabble', [
      turn('p1', 100),
      turn('p2', 120),
      tileCount('p1', { p2: 9, p3: 4 }),
    ])

    expect(result.scores).toEqual({ p1: 113, p2: 111, p3: -4 })
    expect(result.over).toBe(false)
  })

  it('ne donne de points à personne si personne n’a fini', () => {
    expect(tileCount(null, { p1: 3, p2: 0 })).toEqual({
      type: 'round',
      scores: { p1: -3, p2: 0 },
      final: true,
    })
  })
})
