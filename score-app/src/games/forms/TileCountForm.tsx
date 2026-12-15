import { useState } from 'react'
import type { RoundEvent } from '../../core/types'
import { fr } from '../../i18n/fr'
import type { RoundFormProps } from '../types'
import { PlayerPicker } from './PlayerPicker'
import { tileCount } from './tileCount'
import './forms.css'

/** Fin de partie au Scrabble : les lettres restantes changent de camp. */
export function TileCountForm({ players, onSubmit }: RoundFormProps) {
  const [finisher, setFinisher] = useState<string | null>()
  const [left, setLeft] = useState<Record<string, string>>({})

  const others = players.filter((p) => p.id !== finisher)
  const event: RoundEvent | null =
    finisher === undefined
      ? null
      : tileCount(
          finisher,
          Object.fromEntries(others.map((p) => [p.id, Number(left[p.id] || '0')])),
        )

  return (
    <div className="stack">
      <PlayerPicker
        legend={fr.round.emptiedRack}
        players={players}
        selected={finisher}
        onSelect={setFinisher}
        noneLabel={fr.round.nobody}
      />

      {finisher !== undefined && (
        <>
          <p className="muted">{fr.round.tilesLeft}</p>
          <ul className="entries">
            {others.map((player) => (
              <li key={player.id}>
                <span className="entries__name">{player.name}</span>
                <input
                  className="field entries__field"
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  aria-label={fr.round.tilesOf(player.name)}
                  value={left[player.id] ?? ''}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 3)
                    setLeft((all) => ({ ...all, [player.id]: digits }))
                  }}
                />
              </li>
            ))}
          </ul>
        </>
      )}

      <button
        type="button"
        className="btn btn--primary btn--big"
        disabled={!event}
        onClick={() => onSubmit(event)}
      >
        {fr.round.validateAndFinish}
      </button>
      <button type="button" className="btn" onClick={() => onSubmit(null)}>
        {fr.round.skip}
      </button>
    </div>
  )
}
