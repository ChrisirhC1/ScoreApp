import { describe, expect, it } from 'vitest'
import { createPointsEngine } from '../engines/pointsEngine'
import { createSlot, type KeyValueStore } from '../storage/storage'
import type { Setup } from '../types'
import { CURRENT_GAME_KEY, isSession, replay } from './session'
import { createSessionStore } from './sessionStore'

const engine = createPointsEngine(() => ({ goal: 0, ranking: 'highest', allowNegative: false }))
const findEngine = (id: string) => (id === 'test' ? engine : undefined)

const setup: Setup = {
  players: [
    { id: 'p1', name: 'Alice' },
    { id: 'p2', name: 'Bob' },
  ],
  teams: [],
  options: {},
}

function memoryStore(): KeyValueStore {
  const map = new Map<string, string>()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  }
}

/** Ouvre un magasin sur le même stockage, comme après un rechargement de la page. */
const open = (backend: KeyValueStore) =>
  createSessionStore(createSlot(backend, CURRENT_GAME_KEY, isSession), findEngine)

const scoresOf = (store: ReturnType<typeof open>) =>
  replay(engine, store.getSnapshot().session!)

describe('sessionStore', () => {
  it('retrouve la partie après un rechargement', () => {
    const backend = memoryStore()
    const store = open(backend)
    store.start('test', setup)
    store.play({ type: 'score', playerId: 'p1', delta: 7 })

    expect(scoresOf(open(backend))).toEqual({ p1: 7, p2: 0 })
  })

  it('annule la dernière action et n’enregistre pas les actions sans effet', () => {
    const store = open(memoryStore())
    store.start('test', setup)
    store.play({ type: 'score', playerId: 'p1', delta: 7 })
    store.play({ type: 'score', playerId: 'p2', delta: -1 })
    store.play({ type: 'score', playerId: 'p2', delta: 0 })

    expect(store.getSnapshot().session!.events).toHaveLength(1)
    store.undo()
    expect(scoresOf(store)).toEqual({ p1: 0, p2: 0 })
  })

  it('bloque les points une fois terminée, jusqu’à la réouverture', () => {
    const store = open(memoryStore())
    store.start('test', setup)
    store.finish()
    store.play({ type: 'score', playerId: 'p1', delta: 1 })
    expect(scoresOf(store).p1).toBe(0)

    store.reopen()
    store.play({ type: 'score', playerId: 'p1', delta: 1 })
    expect(scoresOf(store).p1).toBe(1)
  })

  it('remet les scores à zéro à la revanche, avec les mêmes joueurs', () => {
    const store = open(memoryStore())
    store.start('test', setup)
    store.play({ type: 'score', playerId: 'p1', delta: 7 })
    store.finish()
    store.rematch()

    expect(store.getSnapshot().session).toEqual({
      gameId: 'test',
      setup,
      events: [],
      finished: false,
    })
  })

  it('efface la partie abandonnée', () => {
    const backend = memoryStore()
    const store = open(backend)
    store.start('test', setup)
    store.discard()

    expect(open(backend).getSnapshot().session).toBeNull()
  })

  it('ignore une partie d’un jeu inconnu', () => {
    const backend = memoryStore()
    open(backend).start('disparu', setup)

    expect(open(backend).getSnapshot().session).toBeNull()
  })

  it('signale une écriture impossible sans perdre la partie affichée', () => {
    const full: KeyValueStore = {
      ...memoryStore(),
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    }
    const store = open(full)
    store.start('test', setup)

    expect(store.getSnapshot().saved).toBe(false)
    expect(store.getSnapshot().session).not.toBeNull()
  })
})
