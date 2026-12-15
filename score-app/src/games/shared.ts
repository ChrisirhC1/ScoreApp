/** Morceaux communs aux définitions de jeux. */
import type { GameOptions } from '../core/types'
import { fr } from '../i18n/fr'
import type { InputConfig, OptionField } from './types'

export const goalField = (label: string, value: number): OptionField => ({
  kind: 'number',
  key: 'goal',
  label,
  help: fr.games.noLimitHelp,
  default: value,
  max: 100000,
})

export const goalOf = (options: GameOptions) =>
  typeof options.goal === 'number' && options.goal > 0 ? options.goal : 0

/** Jeux à manches : pas de boutons sous les scores, le pavé sert à corriger. */
export const roundInput = (allowNegative: boolean): InputConfig => ({
  steps: [],
  keypad: true,
  allowNegative,
  unit: fr.units.points,
})
