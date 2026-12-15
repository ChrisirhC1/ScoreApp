import { createPointsEngine } from '../../core/engines/pointsEngine'
import { fr } from '../../i18n/fr'
import { WinnerRoundForm } from '../forms/WinnerRoundForm'
import { goalField, goalOf, roundInput } from '../shared'
import type { GameDefinition } from '../types'

const t = fr.games.domino

export const domino: GameDefinition = {
  id: 'domino',
  name: 'Domino',
  icon: '🎲',
  hue: 190,
  tagline: t.tagline,
  players: { min: 2, max: 4 },
  teams: 'optional',
  options: [goalField(t.goal, 100)],
  rules: {
    summary: t.rules,
    link: {
      url: 'https://www.schmidtspiele.de/files/Produkte/4/49207%20-%20Domino/49207_Domino_DE-FR-IT.pdf',
      label: t.link,
    },
  },
  engine: createPointsEngine((options) => ({
    goal: goalOf(options),
    ranking: 'highest',
    allowNegative: false,
  })),
  input: () => roundInput(false),
  round: { Form: WinnerRoundForm, title: fr.round.title },
}
