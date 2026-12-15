import { createPointsEngine } from '../../core/engines/pointsEngine'
import { fr } from '../../i18n/fr'
import { WinnerRoundForm } from '../forms/WinnerRoundForm'
import { goalField, goalOf, roundInput } from '../shared'
import type { GameDefinition, QuickAdd } from '../types'

const t = fr.games.uno

/** Barème Mattel : chiffres à leur valeur, cartes action 20, jokers 50. */
const CARDS: QuickAdd[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((value) => ({ label: String(value), value })),
  { label: t.plusTwo, value: 20 },
  { label: t.actionCard, value: 20 },
  { label: t.wildCard, value: 50 },
]

export const uno: GameDefinition = {
  id: 'uno',
  name: 'Uno',
  icon: '🃏',
  hue: 350,
  tagline: t.tagline,
  players: { min: 2, max: 10 },
  teams: 'none',
  options: [goalField(t.goal, 500)],
  rules: {
    summary: t.rules,
    link: {
      url: 'https://service.mattel.com/instruction-sheets/files/W2087%20UNO%5BEnglish-French-German-Italian-Dutch-Spanish-Portuguese-Swedish-Finish-Danish-Norwegian-Polish-Czech-Slovak-Hungarian-Russian-Greek-Turkish-Arabic%5D%5B19A%5D.PDF.pdf',
      label: t.link,
    },
  },
  engine: createPointsEngine((options) => ({
    goal: goalOf(options),
    ranking: 'highest',
    allowNegative: false,
  })),
  input: () => roundInput(false),
  round: { Form: WinnerRoundForm, title: fr.round.title, quickAdds: CARDS },
}
