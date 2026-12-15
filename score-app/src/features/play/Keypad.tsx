import { useState } from 'react'
import type { InputConfig } from '../../games/types'
import { fr } from '../../i18n/fr'
import { NumberPad } from '../../ui/NumberPad'

interface Props {
  total: number
  input: InputConfig
  onScore: (delta: number) => void
}

/** Un montant à ajouter, retirer, ou à fixer comme total. */
export function Keypad({ total, input, onScore }: Props) {
  const [digits, setDigits] = useState('')
  const [negative, setNegative] = useState(false)
  const amount = Number(digits || '0')

  return (
    <div className="stack keypad">
      <NumberPad
        digits={digits}
        setDigits={setDigits}
        negative={negative}
        onToggleSign={input.allowNegative ? () => setNegative((n) => !n) : undefined}
      />

      {input.quickAdds && (
        <div className="row">
          {input.quickAdds.map((quick) => (
            <button
              key={quick.label}
              type="button"
              className="btn"
              onClick={() => setDigits(String(amount + quick.value))}
            >
              {quick.label}
            </button>
          ))}
        </div>
      )}

      <div className="row">
        <button
          type="button"
          className="btn btn--minus"
          disabled={amount === 0}
          onClick={() => onScore(-amount)}
        >
          − {fr.keypad.remove}
        </button>
        <button
          type="button"
          className="btn btn--plus"
          disabled={amount === 0}
          onClick={() => onScore(amount)}
        >
          + {fr.keypad.add}
        </button>
      </div>
      <button
        type="button"
        className="btn"
        disabled={digits === ''}
        onClick={() => onScore((negative ? -amount : amount) - total)}
      >
        = {fr.keypad.setTotal}
      </button>
    </div>
  )
}
