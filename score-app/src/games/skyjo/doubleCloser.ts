import type { RoundEvent } from '../../core/types'

/**
 * Règle officielle : si celui qui a terminé la manche n'a pas strictement le plus
 * petit score, ses points de la manche sont doublés. Seulement s'ils sont positifs.
 */
export function doubleCloser({ scores, closerId }: RoundEvent): Record<string, number> {
  if (!closerId) return scores

  const own = scores[closerId]
  if (own === undefined || own <= 0) return scores

  const strictlyLowest = Object.entries(scores).every(([id, score]) => id === closerId || score > own)
  return strictlyLowest ? scores : { ...scores, [closerId]: own * 2 }
}
