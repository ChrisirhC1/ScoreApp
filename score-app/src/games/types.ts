import type { ComponentType } from 'react'
import type { GameEngine, GameOptions, Player, RoundEvent } from '../core/types'

interface BaseField {
  key: string
  label: string
  /** Masque le réglage quand il n'a pas de sens avec les autres. */
  visibleWhen?: (options: GameOptions) => boolean
}

/** Réglages d'un jeu : l'écran de préparation les affiche sans code spécifique. */
export type OptionField = BaseField &
  (
    | { kind: 'choice'; default: string; choices: { value: string; label: string }[] }
    | { kind: 'number'; default: number; max: number; help?: string }
    | { kind: 'toggle'; default: boolean }
  )

/** Un montant qu'on ajoute d'une touche : un bonus, la valeur d'une carte… */
export interface QuickAdd {
  label: string
  value: number
}

export interface InputConfig {
  /** Boutons rapides sous chaque score. */
  steps: number[]
  /** Autorise la saisie d'un montant libre. */
  keypad: boolean
  allowNegative: boolean
  unit: (total: number) => string
  quickAdds?: QuickAdd[]
}

export interface RoundFormProps {
  players: Player[]
  quickAdds?: QuickAdd[]
  /** Ce que chacun gagnerait réellement, une fois les règles du jeu appliquées. */
  preview: (event: RoundEvent) => Record<string, number>
  /** `null` : ne rien compter (terminer sans décompte). */
  onSubmit: (event: RoundEvent | null) => void
}

export interface RoundConfig {
  Form: ComponentType<RoundFormProps>
  title: string
  quickAdds?: QuickAdd[]
}

export interface GameDefinition {
  id: string
  name: string
  icon: string
  /** Teinte (0-360) de la carte du jeu. */
  hue: number
  tagline: string
  players: { min: number; max: number }
  teams: 'none' | 'optional' | 'required'
  options: OptionField[]
  rules: { summary: string[]; link?: { url: string; label: string } }
  engine: GameEngine
  input: (options: GameOptions) => InputConfig
  /** Présent pour les jeux qui se comptent manche par manche. */
  round?: RoundConfig
  /** Décompte proposé quand on termine la partie. */
  finalRound?: RoundConfig
}
