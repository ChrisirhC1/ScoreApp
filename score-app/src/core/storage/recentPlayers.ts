import { createSlot, type KeyValueStore } from './storage'

export const RECENT_PLAYERS_KEY = 'scoreapp:recentPlayers'
export const MAX_RECENT_PLAYERS = 12

const isNameList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((name) => typeof name === 'string')

/** Place les noms de la dernière partie en tête, sans doublon (casse ignorée). */
export function mergeRecentPlayers(previous: string[], latest: string[]): string[] {
  const seen = new Set<string>()
  const merged: string[] = []

  for (const name of [...latest, ...previous]) {
    const trimmed = name.trim()
    const key = trimmed.toLocaleLowerCase('fr')
    if (!trimmed || seen.has(key)) continue
    seen.add(key)
    merged.push(trimmed)
  }

  return merged.slice(0, MAX_RECENT_PLAYERS)
}

export function createRecentPlayers(store: KeyValueStore | null) {
  const slot = createSlot(store, RECENT_PLAYERS_KEY, isNameList)
  const list = () => slot.load() ?? []

  return {
    list,
    clear: slot.clear,
    remember: (names: string[]) => slot.save(mergeRecentPlayers(list(), names)),
  }
}
