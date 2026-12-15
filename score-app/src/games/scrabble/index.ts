import { createPointsEngine } from '../../core/engines/pointsEngine'
import { fr } from '../../i18n/fr'
import { TileCountForm } from '../forms/TileCountForm'
import type { GameDefinition } from '../types'

const t = fr.games.scrabble

export const scrabble: GameDefinition = {
  id: 'scrabble',
  name: 'Scrabble',
  icon: '🔤',
  hue: 28,
  tagline: t.tagline,
  players: { min: 2, max: 4 },
  teams: 'none',
  options: [],
  rules: {
    summary: t.rules,
    link: { url: 'https://service.mattel.com/instruction_sheets/53639-ENG.pdf', label: t.link },
  },
  // Le décompte des lettres restantes peut faire passer sous zéro.
  engine: createPointsEngine(() => ({ goal: 0, ranking: 'highest', allowNegative: true })),
  input: () => ({
    steps: [],
    keypad: true,
    allowNegative: false,
    unit: fr.units.points,
    quickAdds: [{ label: t.bonus, value: 50 }],
  }),
  finalRound: { Form: TileCountForm, title: t.finalTitle },
}
