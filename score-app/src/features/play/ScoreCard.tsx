import type { InputConfig } from '../../games/types'
import { fr } from '../../i18n/fr'
import { hueStyle } from '../../ui/hue'
import { useRecentDelta } from './useRecentDelta'

interface Props {
  name: string
  total: number
  hue: number
  leader: boolean
  input: InputConfig
  onScore: (delta: number) => void
  onOpenKeypad: () => void
  /** Bouton d'ouverture du pavé, pour les jeux sans boutons rapides. */
  keypadLabel?: string
}

const signed = (n: number) => (n > 0 ? `+${n}` : `−${Math.abs(n)}`)

export function ScoreCard({ name, total, hue, leader, input, onScore, onOpenKeypad, keypadLabel }: Props) {
  const delta = useRecentDelta(total)
  const unit = input.unit(total)

  const summary = (
    <>
      <span className="score-card__name">
        {leader && (
          <span role="img" aria-label={fr.play.leader}>
            👑{' '}
          </span>
        )}
        {name}
      </span>
      <span className="score-card__total">{total}</span>
      <span className="muted score-card__unit">{unit}</span>
    </>
  )

  return (
    <article className="score-card" style={hueStyle(hue)}>
      {input.keypad ? (
        <button
          type="button"
          className="score-card__main"
          aria-label={fr.play.openKeypad(name, total, unit)}
          onClick={onOpenKeypad}
        >
          {summary}
        </button>
      ) : (
        <div className="score-card__main">{summary}</div>
      )}

      {delta !== 0 && (
        <span className={`score-card__delta ${delta > 0 ? 'is-up' : 'is-down'}`} aria-hidden="true">
          {signed(delta)}
        </span>
      )}

      <div className="score-card__steps">
        {keypadLabel && (
          <button type="button" className="btn btn--plus" onClick={onOpenKeypad}>
            + {keypadLabel}
          </button>
        )}
        {input.steps.map((step) => (
          <button
            key={step}
            type="button"
            className={`btn ${step > 0 ? 'btn--plus' : 'btn--minus'}`}
            aria-label={fr.play.add(name, step)}
            onClick={() => onScore(step)}
          >
            {signed(step)}
          </button>
        ))}
      </div>
    </article>
  )
}
