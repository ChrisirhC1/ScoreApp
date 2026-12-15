import { describe, expect, it } from 'vitest'
import { createRecentPlayers, MAX_RECENT_PLAYERS, mergeRecentPlayers } from './recentPlayers'
import { createSlot, SCHEMA_VERSION, type KeyValueStore } from './storage'

function memoryStore(initial: Record<string, string> = {}): KeyValueStore {
  const map = new Map(Object.entries(initial))
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  }
}

const throwingStore: KeyValueStore = {
  getItem: () => {
    throw new Error('SecurityError')
  },
  setItem: () => {
    throw new Error('QuotaExceededError')
  },
  removeItem: () => {
    throw new Error('SecurityError')
  },
}

const isNumber = (value: unknown): value is number => typeof value === 'number'

describe('createSlot', () => {
  it('relit ce qui a été sauvegardé, puis oublie après clear', () => {
    const slot = createSlot(memoryStore(), 'k', isNumber)

    expect(slot.save(42)).toBe(true)
    expect(slot.load()).toBe(42)

    slot.clear()
    expect(slot.load()).toBeNull()
  })

  it.each([
    ['JSON corrompu', '{oups'],
    ['autre version', JSON.stringify({ version: SCHEMA_VERSION + 1, data: 1 })],
    ['forme inattendue', JSON.stringify({ version: SCHEMA_VERSION, data: 'un' })],
    ['sans enveloppe', '1'],
    ['null', 'null'],
  ])('ignore une sauvegarde invalide : %s', (_label, raw) => {
    expect(createSlot(memoryStore({ k: raw }), 'k', isNumber).load()).toBeNull()
  })

  it.each([
    ['stockage qui lève', throwingStore],
    ['stockage absent', null],
  ])('ne plante pas : %s', (_label, store) => {
    const slot = createSlot(store, 'k', isNumber)

    expect(slot.load()).toBeNull()
    expect(slot.save(1)).toBe(false)
    expect(() => slot.clear()).not.toThrow()
  })
})

describe('recentPlayers', () => {
  it('met les derniers joueurs en tête et retire les doublons', () => {
    expect(mergeRecentPlayers(['Alice', 'Bob'], [' bob ', 'Chloé', ''])).toEqual([
      'bob',
      'Chloé',
      'Alice',
    ])
  })

  it('limite la liste', () => {
    const names = Array.from({ length: MAX_RECENT_PLAYERS + 5 }, (_, i) => `J${i}`)

    expect(mergeRecentPlayers([], names)).toHaveLength(MAX_RECENT_PLAYERS)
  })

  it('se souvient d’une partie à l’autre', () => {
    const store = memoryStore()
    createRecentPlayers(store).remember(['Alice'])
    createRecentPlayers(store).remember(['Bob'])

    expect(createRecentPlayers(store).list()).toEqual(['Bob', 'Alice'])
  })
})
