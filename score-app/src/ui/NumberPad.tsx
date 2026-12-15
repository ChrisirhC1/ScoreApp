import { useEffect, type Dispatch, type SetStateAction } from 'react'
import { fr } from '../i18n/fr'
import './numberPad.css'

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
const MAX_DIGITS = 6

interface Props {
  digits: string
  setDigits: Dispatch<SetStateAction<string>>
  negative?: boolean
  /** Affiche la touche ± quand elle est fournie. */
  onToggleSign?: () => void
}

export function NumberPad({ digits, setDigits, negative = false, onToggleSign }: Props) {
  const type = (digit: string) =>
    setDigits((d) => (d + digit).replace(/^0+(?=\d)/, '').slice(0, MAX_DIGITS))
  const erase = () => setDigits((d) => d.slice(0, -1))

  // Clavier physique : écouté sur la fenêtre, car le focus de la boîte est hors du pavé.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (/^\d$/.test(event.key)) type(event.key)
      else if (event.key === 'Backspace') erase()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <>
      <output className="pad__value" aria-label={fr.keypad.amount}>
        {negative ? '−' : ''}
        {digits || '0'}
      </output>

      <div className="pad__keys">
        {DIGITS.map((digit) => (
          <button key={digit} type="button" className="btn" onClick={() => type(digit)}>
            {digit}
          </button>
        ))}
        {onToggleSign ? (
          <button
            type="button"
            className="btn"
            aria-label={fr.keypad.sign}
            aria-pressed={negative}
            onClick={onToggleSign}
          >
            ±
          </button>
        ) : (
          <span />
        )}
        <button type="button" className="btn" onClick={() => type('0')}>
          0
        </button>
        <button type="button" className="btn" aria-label={fr.keypad.erase} onClick={erase}>
          ⌫
        </button>
      </div>
    </>
  )
}
