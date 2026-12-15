import type { Player } from '../../core/types'
import { hueStyle, playerHue } from '../../ui/hue'

interface Props {
  legend: string
  players: Player[]
  selected: string | null | undefined
  onSelect: (playerId: string | null) => void
  /** Ajoute un choix « aucun joueur ». */
  noneLabel?: string
}

/** `undefined` : rien de choisi ; `null` : « aucun joueur ». */
export function PlayerPicker({ legend, players, selected, onSelect, noneLabel }: Props) {
  return (
    <fieldset className="picker">
      <legend>{legend}</legend>
      <div className="chips">
        {players.map((player, index) => (
          <button
            key={player.id}
            type="button"
            className="chip chip--team"
            style={hueStyle(playerHue(index))}
            aria-pressed={selected === player.id}
            onClick={() => onSelect(player.id)}
          >
            {player.name}
          </button>
        ))}
        {noneLabel && (
          <button
            type="button"
            className="chip chip--team"
            style={hueStyle(215)}
            aria-pressed={selected === null}
            onClick={() => onSelect(null)}
          >
            {noneLabel}
          </button>
        )}
      </div>
    </fieldset>
  )
}
