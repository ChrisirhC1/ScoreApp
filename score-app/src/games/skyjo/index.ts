import { createPointsEngine } from '../../core/engines/pointsEngine'
import { fr } from '../../i18n/fr'
import { AllScoresRoundForm } from '../forms/AllScoresRoundForm'
import { goalField, goalOf, roundInput } from '../shared'
import type { GameDefinition } from '../types'
import { doubleCloser } from './doubleCloser'

const t = fr.games.skyjo

export const skyjo: GameDefinition = {
  id: 'skyjo',
  name: 'Skyjo',
  icon: '🌤️',
  hue: 150,
  tagline: t.tagline,
  players: { min: 2, max: 8 },
  teams: 'none',
  options: [goalField(t.goal, 100)],
  rules: {
    summary: t.rules,
    link: { url: 'https://www.magilano.com/products/skyjo', label: t.link },
  },
  engine: createPointsEngine((options) => ({
    goal: goalOf(options),
    ranking: 'lowest',
    allowNegative: true,
    adjustRound: doubleCloser,
  })),
  input: () => roundInput(true),
  round: { Form: AllScoresRoundForm, title: fr.round.title },
}
