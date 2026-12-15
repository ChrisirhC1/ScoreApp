import { describe, expect, it } from 'vitest'
import { standings } from '../standings'
import type { GameEvent, Setup } from '../types'
import { createPointsEngine, type PointsRules } from './pointsEngine'

const solo: Setup = {
  players: [
    { id: 'p1', name: 'Alice' },
    { id: 'p2', name: 'Bob' },
    { id: 'p3', name: 'Chloé' },
  ],
  teams: [],
  options: {},
}

const teams: Setup = {
  players: [
    { id: 'p1', name: 'Alice', teamId: 't1' },
    { id: 'p2', name: 'Bob', teamId: 't2' },
    { id: 'p3', name: 'Chloé', teamId: 't1' },
  ],
  teams: [
    { id: 't1', name: 'Rouges' },
    { id: 't2', name: 'Bleus' },
  ],
  options: {},
}

const engineWith = (rules: Partial<PointsRules>) =>
  createPointsEngine(() => ({ goal: 0, ranking: 'highest', allowNegative: false, ...rules }))

const score = (playerId: string, delta: number): GameEvent => ({ type: 'score', playerId, delta })

describe('pointsEngine', () => {
  it('cumule les points sans modifier l’état précédent', () => {
    const engine = engineWith({})
    const start = engine.init(solo)
    const next = engine.apply(start, score('p1', 5), solo)

    expect(start.p1).toBe(0)
    expect(next.p1).toBe(5)
  })

  it('bloque à zéro quand les négatifs sont interdits', () => {
    const engine = engineWith({})
    const start = engine.init(solo)

    expect(engine.apply(start, score('p1', -3), solo)).toBe(start)
    expect(engine.apply({ ...start, p1: 2 }, score('p1', -3), solo).p1).toBe(0)
  })

  it('accepte les négatifs quand ils sont autorisés', () => {
    const engine = engineWith({ allowNegative: true })

    expect(engine.apply(engine.init(solo), score('p1', -3), solo).p1).toBe(-3)
  })

  it('ignore un joueur inconnu', () => {
    const engine = engineWith({})
    const start = engine.init(solo)

    expect(engine.apply(start, score('p9', 1), solo)).toBe(start)
  })

  it('termine quand l’objectif est atteint, même si le plus bas gagne', () => {
    const engine = engineWith({ goal: 100, ranking: 'lowest' })

    expect(engine.isOver({ p1: 99, p2: 0, p3: 0 }, solo)).toBe(false)
    expect(engine.isOver({ p1: 100, p2: 0, p3: 0 }, solo)).toBe(true)
  })

  it('compare l’objectif au total de l’équipe', () => {
    const engine = engineWith({ goal: 10 })

    expect(engine.isOver({ p1: 6, p2: 9, p3: 4 }, teams)).toBe(true)
  })
})

describe('standings', () => {
  it('donne le même rang aux ex æquo', () => {
    const result = standings(solo, { p1: 4, p2: 9, p3: 9 }, 'highest')

    expect(result.map((s) => [s.name, s.rank])).toEqual([
      ['Bob', 1],
      ['Chloé', 1],
      ['Alice', 3],
    ])
  })

  it('classe du plus bas au plus haut', () => {
    const result = standings(solo, { p1: 4, p2: 9, p3: -1 }, 'lowest')

    expect(result.map((s) => s.name)).toEqual(['Chloé', 'Alice', 'Bob'])
  })

  it('additionne les scores d’une équipe', () => {
    const result = standings(teams, { p1: 3, p2: 5, p3: 4 }, 'highest')

    expect(result.map((s) => [s.name, s.total])).toEqual([
      ['Rouges', 7],
      ['Bleus', 5],
    ])
  })
})
