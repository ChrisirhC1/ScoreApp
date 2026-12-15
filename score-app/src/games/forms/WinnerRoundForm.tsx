import { useState } from 'react'
import { fr } from '../../i18n/fr'
import { NumberPad } from '../../ui/NumberPad'
import type { RoundFormProps } from '../types'
import { PlayerPicker } from './PlayerPicker'
import './forms.css'

/** Un gagnant par manche, qui marque des points (Uno, Domino). */
export function WinnerRoundForm({ players, quickAdds, onSubmit }: RoundFormProps) {
  const [winner, setWinner] = useState<string | null>()
  const [digits, setDigits] = useState('')
  const [counting, setCounting] = useState(false)
  const [cards, setCards] = useState<number[]>([])

  const points = counting ? cards.reduce((sum, value) => sum + value, 0) : Number(digits || '0')

  return (
    <div className="stack">
      <PlayerPicker
        legend={fr.round.winner}
        players={players}
        selected={winner}
        onSelect={setWinner}
      />

      {quickAdds && (
        <div className="row">
          {[false, true].map((mode) => (
            <button
              key={String(mode)}
              type="button"
              className="btn btn--tab"
              aria-pressed={counting === mode}
              onClick={() => setCounting(mode)}
            >
              {mode ? fr.round.countCards : fr.round.typeTotal}
            </button>
          ))}
        </div>
      )}

      {counting && quickAdds ? (
        <>
          <output className="pad__value" aria-label={fr.keypad.amount}>
            {points}
          </output>
          <div className="cards">
            {quickAdds.map((card) => (
              <button
                key={card.label}
                type="button"
                className="btn"
                onClick={() => setCards((c) => [...c, card.value])}
              >
                {card.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn"
            disabled={cards.length === 0}
            onClick={() => setCards((c) => c.slice(0, -1))}
          >
            ⌫ {fr.round.removeCard(cards.length)}
          </button>
        </>
      ) : (
        <NumberPad digits={digits} setDigits={setDigits} />
      )}

      <button
        type="button"
        className="btn btn--primary btn--big"
        disabled={!winner || points === 0}
        onClick={() =>
          winner && onSubmit({ type: 'round', scores: { [winner]: points }, closerId: winner })
        }
      >
        {fr.round.validate}
      </button>
    </div>
  )
}
