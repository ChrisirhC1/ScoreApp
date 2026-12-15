import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { recentPlayers, sessionStore, useSession } from '../../app/stores'
import {
  addPlayer,
  assignTeam,
  cleanName,
  hasPlayer,
  MAX_NAME_LENGTH,
  MAX_TEAMS,
  MIN_TEAMS,
  removePlayer,
  renamePlayer,
  renameTeam,
  setTeamCount,
  shuffleTeams,
  validateRoster,
  type Roster,
} from '../../core/setup'
import { defaultOptions, findGame } from '../../games/registry'
import type { GameDefinition } from '../../games/types'
import { fr } from '../../i18n/fr'
import { ConfirmDialog } from '../../ui/Dialog'
import { hueStyle, playerHue } from '../../ui/hue'
import { OptionFields } from './OptionFields'
import './setup.css'

export function SetupPage() {
  const game = findGame(useParams().gameId)
  if (!game) return <Navigate to="/" replace />
  return <SetupForm key={game.id} game={game} />
}

function SetupForm({ game }: { game: GameDefinition }) {
  const navigate = useNavigate()
  const { session } = useSession()
  const [roster, setRoster] = useState<Roster>(() =>
    game.teams === 'required'
      ? setTeamCount({ players: [], teams: [] }, MIN_TEAMS, fr.setup.teamName)
      : { players: [], teams: [] },
  )
  const [options, setOptions] = useState(() => defaultOptions(game))
  const [draft, setDraft] = useState('')
  const [recent] = useState(recentPlayers.list)
  const [confirmReplace, setConfirmReplace] = useState(false)

  const teamCount = roster.teams.length
  const full = roster.players.length >= game.players.max
  const suggestions = recent.filter((name) => !hasPlayer(roster, name))

  // Un nom tapé mais pas encore ajouté compte quand même au lancement.
  const finalRoster = addPlayer(roster, draft, game.players.max)
  const error = validateRoster(finalRoster, game.players.min)

  const add = (name: string) => setRoster((r) => addPlayer(r, name, game.players.max))

  const submitDraft = (event: FormEvent) => {
    event.preventDefault()
    add(draft)
    setDraft('')
  }

  const start = () => {
    const players = finalRoster.players.map((p) => ({ ...p, name: cleanName(p.name) }))
    const teams = finalRoster.teams.map((t, i) => ({
      ...t,
      name: t.name.trim() || fr.setup.teamName(i + 1),
    }))
    recentPlayers.remember(players.map((p) => p.name))
    sessionStore.start(game.id, { players, teams, options })
    navigate('/play', { replace: true })
  }

  const submit = () => {
    if (session && !session.finished) setConfirmReplace(true)
    else start()
  }

  return (
    <div className="stack">
      <Link className="back" to={`/game/${game.id}`}>
        ← {game.name}
      </Link>
      <h1 className="setup__title">{fr.setup.title}</h1>

      <form className="setup__add" onSubmit={submitDraft}>
        <input
          className="field"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={full ? fr.setup.full(game.players.max) : fr.setup.playerName}
          aria-label={fr.setup.playerName}
          maxLength={MAX_NAME_LENGTH}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="done"
          disabled={full}
        />
        <button type="submit" className="btn btn--primary" disabled={full || !draft.trim()}>
          {fr.setup.add}
        </button>
      </form>

      {suggestions.length > 0 && !full && (
        <div>
          <p className="muted setup__hint">{fr.setup.recent}</p>
          <div className="chips">
            {suggestions.map((name) => (
              <button key={name} type="button" className="chip" onClick={() => add(name)}>
                + {name}
              </button>
            ))}
          </div>
        </div>
      )}

      {game.teams === 'optional' && (
        <label className="panel option option--inline">
          <span>{fr.setup.teamMode}</span>
          <input
            className="switch"
            type="checkbox"
            role="switch"
            checked={teamCount > 0}
            onChange={(event) =>
              setRoster((r) =>
                setTeamCount(r, event.target.checked ? MIN_TEAMS : 0, fr.setup.teamName),
              )
            }
          />
        </label>
      )}

      {teamCount > 0 && (
        <section className="panel stack">
          <div className="stepper">
            <h2>{fr.setup.teamCount}</h2>
            <button
              type="button"
              className="icon-button"
              aria-label={fr.setup.lessTeams}
              disabled={teamCount <= MIN_TEAMS}
              onClick={() => setRoster((r) => setTeamCount(r, teamCount - 1, fr.setup.teamName))}
            >
              −
            </button>
            <output>{teamCount}</output>
            <button
              type="button"
              className="icon-button"
              aria-label={fr.setup.moreTeams}
              disabled={teamCount >= MAX_TEAMS}
              onClick={() => setRoster((r) => setTeamCount(r, teamCount + 1, fr.setup.teamName))}
            >
              +
            </button>
          </div>
          {roster.teams.map((team, index) => (
            <input
              key={team.id}
              className="field team-field"
              style={hueStyle(playerHue(index))}
              value={team.name}
              aria-label={fr.setup.teamNameLabel(index + 1)}
              maxLength={MAX_NAME_LENGTH}
              onFocus={(event) => event.target.select()}
              onChange={(event) => setRoster((r) => renameTeam(r, team.id, event.target.value))}
            />
          ))}
          <button
            type="button"
            className="btn"
            disabled={roster.players.length < 2}
            onClick={() => setRoster((r) => shuffleTeams(r))}
          >
            🔀 {fr.setup.shuffle}
          </button>
        </section>
      )}

      {roster.players.length > 0 && (
        <section>
          <h2>
            {fr.setup.players} ({roster.players.length})
          </h2>
          <ul className="roster">
            {roster.players.map((player) => (
              <li key={player.id} className="roster__item">
                <input
                  className="field"
                  value={player.name}
                  aria-label={fr.setup.playerName}
                  maxLength={MAX_NAME_LENGTH}
                  onChange={(event) =>
                    setRoster((r) => renamePlayer(r, player.id, event.target.value))
                  }
                />
                <button
                  type="button"
                  className="icon-button"
                  aria-label={fr.setup.removePlayer(player.name)}
                  onClick={() => setRoster((r) => removePlayer(r, player.id))}
                >
                  ✕
                </button>
                {teamCount > 0 && (
                  <div className="chips" role="group" aria-label={fr.setup.teamOf(player.name)}>
                    {roster.teams.map((team, index) => (
                      <button
                        key={team.id}
                        type="button"
                        className="chip chip--team"
                        style={hueStyle(playerHue(index))}
                        aria-pressed={player.teamId === team.id}
                        onClick={() => setRoster((r) => assignTeam(r, player.id, team.id))}
                      >
                        {team.name || fr.setup.teamName(index + 1)}
                      </button>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {game.options.length > 0 && (
        <section className="panel stack">
          <h2>{fr.setup.options}</h2>
          <OptionFields
            fields={game.options}
            options={options}
            onChange={(key, value) => setOptions((o) => ({ ...o, [key]: value }))}
          />
        </section>
      )}

      <div className="setup__start">
        {error && (
          <p className="muted" role="status">
            {error === 'tooFewPlayers'
              ? fr.setup.errors.tooFewPlayers(game.players.min)
              : fr.setup.errors[error]}
          </p>
        )}
        <button
          type="button"
          className="btn btn--primary btn--big"
          disabled={error !== null}
          onClick={submit}
        >
          {fr.setup.start}
        </button>
      </div>

      <ConfirmDialog
        open={confirmReplace}
        title={fr.setup.replaceTitle}
        text={fr.setup.replaceText}
        confirmLabel={fr.setup.replaceConfirm}
        onConfirm={start}
        onClose={() => setConfirmReplace(false)}
      />
    </div>
  )
}
