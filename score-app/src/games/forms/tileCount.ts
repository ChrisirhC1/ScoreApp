import type { RoundEvent } from '../../core/types'

/**
 * Chacun perd la valeur de ses lettres restantes ; celui qui a tout posé
 * (`null` si personne) ajoute la somme de celles des autres.
 */
export function tileCount(finisher: string | null, left: Record<string, number>): RoundEvent {
  const scores = Object.fromEntries(Object.entries(left).map(([id, points]) => [id, 0 - points]))
  if (finisher) scores[finisher] = Object.values(left).reduce((sum, points) => sum + points, 0)

  return { type: 'round', scores, final: true, ...(finisher && { closerId: finisher }) }
}
