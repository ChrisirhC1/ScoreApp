import type { GameOptions } from '../core/types'
import { domino } from './domino'
import { freePoints } from './free-points'
import { scrabble } from './scrabble'
import { skyjo } from './skyjo'
import type { GameDefinition } from './types'
import { uno } from './uno'

/** Ajouter un jeu = créer son module et l'ajouter à cette liste. */
export const GAMES: GameDefinition[] = [freePoints, scrabble, domino, uno, skyjo]

export const findGame = (id: string | undefined) => GAMES.find((game) => game.id === id)

export function defaultOptions(game: GameDefinition): GameOptions {
  return Object.fromEntries(game.options.map((field) => [field.key, field.default]))
}
