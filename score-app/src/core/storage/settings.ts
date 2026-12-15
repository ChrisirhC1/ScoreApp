import { createSlot, isRecord, type KeyValueStore } from './storage'

export const SETTINGS_KEY = 'scoreapp:settings'

export interface Settings {
  keepAwake: boolean
}

export const DEFAULT_SETTINGS: Settings = { keepAwake: true }

const isSettings = (value: unknown): value is Settings =>
  isRecord(value) && typeof value.keepAwake === 'boolean'

export function createSettings(store: KeyValueStore | null) {
  const slot = createSlot(store, SETTINGS_KEY, isSettings)

  return {
    get: (): Settings => slot.load() ?? DEFAULT_SETTINGS,
    save: slot.save,
    clear: slot.clear,
  }
}
