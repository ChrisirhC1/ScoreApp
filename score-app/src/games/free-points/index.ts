import { createPointsEngine } from '../../core/engines/pointsEngine'
import type { GameOptions } from '../../core/types'
import { fr } from '../../i18n/fr'
import type { GameDefinition } from '../types'

const t = fr.games.freePoints

const countsWins = (options: GameOptions) => options.counter === 'wins'
const countsPoints = (options: GameOptions) => !countsWins(options)
const asNumber = (value: unknown) => (typeof value === 'number' && value > 0 ? value : 0)

export const freePoints: GameDefinition = {
  id: 'free-points',
  name: t.name,
  icon: '🎯',
  hue: 262,
  tagline: t.tagline,
  players: { min: 2, max: 16 },
  teams: 'optional',
  options: [
    {
      kind: 'choice',
      key: 'counter',
      label: t.counter,
      default: 'points',
      choices: [
        { value: 'points', label: t.counterPoints },
        { value: 'wins', label: t.counterWins },
      ],
    },
    {
      kind: 'number',
      key: 'goal',
      label: t.goal,
      help: fr.games.noLimitHelp,
      default: 0,
      max: 100000,
      visibleWhen: countsPoints,
    },
    {
      kind: 'choice',
      key: 'ranking',
      label: t.ranking,
      default: 'highest',
      choices: [
        { value: 'highest', label: t.highest },
        { value: 'lowest', label: t.lowest },
      ],
      visibleWhen: countsPoints,
    },
    {
      kind: 'toggle',
      key: 'allowNegative',
      label: t.allowNegative,
      default: false,
      visibleWhen: countsPoints,
    },
    {
      kind: 'number',
      key: 'winsGoal',
      label: t.winsGoal,
      help: fr.games.noLimitHelp,
      default: 3,
      max: 99,
      visibleWhen: countsWins,
    },
  ],
  rules: { summary: t.rules },
  engine: createPointsEngine((options) =>
    countsWins(options)
      ? { goal: asNumber(options.winsGoal), ranking: 'highest', allowNegative: false }
      : {
          goal: asNumber(options.goal),
          ranking: options.ranking === 'lowest' ? 'lowest' : 'highest',
          allowNegative: options.allowNegative === true,
        },
  ),
  input: (options) =>
    countsWins(options)
      ? { steps: [-1, 1], keypad: false, allowNegative: false, unit: fr.units.wins }
      : {
          steps: [-1, 1],
          keypad: true,
          allowNegative: options.allowNegative === true,
          unit: fr.units.points,
        },
}
