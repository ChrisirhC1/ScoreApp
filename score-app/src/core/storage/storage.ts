/**
 * Accès au stockage local. Rien ici ne doit pouvoir faire planter l'app :
 * stockage bloqué, quota plein ou données corrompues sont tous tolérés.
 */

/** Version du format des données. Une sauvegarde d'une autre version est ignorée. */
export const SCHEMA_VERSION = 1

export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export type Validator<T> = (value: unknown) => value is T

export interface Slot<T> {
  load(): T | null
  /** Écriture synchrone : terminée avant que le téléphone ne se verrouille. */
  save(data: T): boolean
  clear(): void
}

export function createSlot<T>(
  store: KeyValueStore | null,
  key: string,
  isValid: Validator<T>,
): Slot<T> {
  return {
    load() {
      try {
        const raw = store?.getItem(key)
        if (!raw) return null

        const envelope: unknown = JSON.parse(raw)
        if (!isRecord(envelope) || envelope.version !== SCHEMA_VERSION) return null

        return isValid(envelope.data) ? envelope.data : null
      } catch {
        return null
      }
    },

    save(data) {
      try {
        if (!store) return false
        store.setItem(key, JSON.stringify({ version: SCHEMA_VERSION, data }))
        return true
      } catch {
        return false
      }
    },

    clear() {
      try {
        store?.removeItem(key)
      } catch {
        // Stockage inaccessible : il n'y a rien à effacer.
      }
    },
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** `window.localStorage` lève une exception quand le navigateur bloque le stockage. */
export function getBrowserStore(): KeyValueStore | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}
