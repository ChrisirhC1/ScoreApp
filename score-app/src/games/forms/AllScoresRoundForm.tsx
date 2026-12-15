import { useState } from 'react'
import type { RoundEvent } from '../../core/types'
import { fr } from '../../i18n/fr'
import type { RoundFormProps } from '../types'
import { PlayerPicker } from './PlayerPicker'
import './forms.css'

interface Entry {
  digits: string
  negative: boolean
}

const EMPTY: Entry = { digits: '', negative: false }

/** Chaque joueur marque à chaque manche, avec éventuellement des négatifs (Skyjo). */
export function AllScoresRoundForm({ players, preview, onSubmit }: RoundFormProps) {
  const [closer, setCloser] = useState<string | null>()
  const [entries, setEntries] = useState<Record<string, Entry>>({})

  const entry = (id: string) => entries[id] ?? EMPTY
  const change = (id: string, changes: Partial<Entry>) =>
    setEntries((all) => ({ ...all, [id]: { ...(all[id] ?? EMPTY), ...changes } }))

  const value = (id: string) => {
    const { digits, negative } = entry(id)
    return negative ? -Number(digits) : Number(digits)
  }

  const complete = !!closer && players.every((p) => entry(p.id).digits !== '')
  const event: RoundEvent | null = complete
    ? {
        type: 'round',
        scores: Object.fromEntries(players.map((p) => [p.id, value(p.id)])),
        closerId: closer,
      }
    : null
  const gains = event ? preview(event) : null

  return (
    <div className="stack">
      <PlayerPicker legend={fr.round.closer} players={players} selected={closer} onSelect={setCloser} />

      <ul className="entries">
        {players.map((player) => {
          const doubled = gains !== null && gains[player.id] !== value(player.id)
          return (
            <li key={player.id}>
              <span className="entries__name">
                {player.name}
                {doubled && (
                  <strong className="entries__note">{fr.round.doubled(gains[player.id]!)}</strong>
                )}
              </span>
              <button
                type="button"
                className="btn entries__sign"
                aria-label={fr.round.negativeFor(player.name)}
                aria-pressed={entry(player.id).negative}
                onClick={() => change(player.id, { negative: !entry(player.id).negative })}
              >
                {entry(player.id).negative ? '−' : '+'}
              </button>
              <input
                className="field entries__field"
                type="text"
                inputMode="numeric"
                placeholder="?"
                aria-label={fr.round.pointsFor(player.name)}
                value={entry(player.id).digits}
                onChange={(e) =>
                  change(player.id, { digits: e.target.value.replace(/\D/g, '').slice(0, 3) })
                }
              />
            </li>
          )
        })}
      </ul>

      <button
        type="button"
        className="btn btn--primary btn--big"
        disabled={!event}
        onClick={() => event && onSubmit(event)}
      >
        {fr.round.validate}
      </button>
    </div>
  )
}
