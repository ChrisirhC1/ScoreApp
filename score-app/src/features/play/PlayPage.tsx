import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { sessionStore, settings, useSession } from '../../app/stores'
import { replay, type Session } from '../../core/session/session'
import { standings } from '../../core/standings'
import { findGame } from '../../games/registry'
import type { RoundEvent } from '../../core/types'
import type { GameDefinition } from '../../games/types'
import { fr } from '../../i18n/fr'
import { ConfirmDialog, Dialog } from '../../ui/Dialog'
import { hueStyle, playerHue } from '../../ui/hue'
import { Keypad } from './Keypad'
import { ScoreCard } from './ScoreCard'
import { useWakeLock } from './useWakeLock'
import './play.css'

export function PlayPage() {
  const { session, saved } = useSession()
  const game = findGame(session?.gameId)

  if (!session || !game) return <Navigate to="/" replace />
  if (session.finished) return <Navigate to="/result" replace />

  return <Board session={session} game={game} saved={saved} />
}

interface BoardProps {
  session: Session
  game: GameDefinition
  saved: boolean
}

function Board({ session, game, saved }: BoardProps) {
  const [keypadFor, setKeypadFor] = useState<string | null>(null)
  const [confirmFinish, setConfirmFinish] = useState(false)
  const [roundOpen, setRoundOpen] = useState(false)
  const [finalOpen, setFinalOpen] = useState(false)
  const awake = useWakeLock(settings.get().keepAwake)

  const { setup, events } = session
  const { players, teams, options } = setup
  const state = replay(game.engine, session)
  const scores = game.engine.scores(state)
  const table = standings(setup, scores, game.engine.ranking(options))
  const input = game.input(options)
  const goal = game.engine.goal(options)
  const over = game.engine.isOver(state, setup)

  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? ''
  const someoneAhead = table.some((s) => s.rank > 1)
  const isLeader = (competitorId: string) =>
    someoneAhead && table.some((s) => s.id === competitorId && s.rank === 1)

  const score = (playerId: string, delta: number) => {
    sessionStore.play({ type: 'score', playerId, delta })
    navigator.vibrate?.(15)
  }

  const preview = (event: RoundEvent) => {
    const after = game.engine.scores(game.engine.apply(state, event, setup))
    return Object.fromEntries(players.map((p) => [p.id, (after[p.id] ?? 0) - (scores[p.id] ?? 0)]))
  }

  const roundNumber = events.filter((e) => e.type === 'round' && !e.final).length + 1
  const finalCounted = events.some((e) => e.type === 'round' && e.final)
  const lowestWins = game.engine.ranking(options) === 'lowest'

  const finish = () => {
    if (game.finalRound && !finalCounted) setFinalOpen(true)
    else setConfirmFinish(true)
  }

  const card = (playerId: string) => (
    <ScoreCard
      key={playerId}
      name={nameOf(playerId)}
      total={scores[playerId] ?? 0}
      hue={playerHue(players.findIndex((p) => p.id === playerId))}
      leader={teams.length === 0 && isLeader(playerId)}
      input={input}
      onScore={(delta) => score(playerId, delta)}
      onOpenKeypad={() => setKeypadFor(playerId)}
      keypadLabel={!game.round && input.steps.length === 0 ? fr.play.addPoints : undefined}
    />
  )

  const last = events[events.length - 1]
  const undoLabel = () => {
    if (!last) return fr.play.undo
    if (last.type === 'score') return fr.play.undoLast(nameOf(last.playerId), last.delta)
    return last.final ? fr.play.undoFinal : fr.play.undoRound(roundNumber - 1)
  }
  const RoundForm = game.round?.Form
  const FinalForm = game.finalRound?.Form

  return (
    <div className="board">
      <div>
        <h1 className="board__title">
          <span aria-hidden="true">{game.icon}</span> {game.name}
        </h1>
        <p className="muted board__goal">
          {[
            goal > 0 && (lowestWins ? fr.play.endsAt : fr.play.goal)(goal, input.unit(goal)),
            lowestWins && fr.play.lowestWins,
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {awake && <p className="muted board__goal">🔆 {fr.play.screenAwake}</p>}
      </div>

      {!saved && (
        <p className="panel board__warning" role="alert">
          ⚠️ {fr.play.notSaved}
        </p>
      )}

      {teams.length === 0 ? (
        <div className="score-grid">{players.map((p) => card(p.id))}</div>
      ) : (
        teams.map((team, index) => (
          <section key={team.id} className="team" style={hueStyle(playerHue(index))}>
            <h2 className="team__head">
              <span>
                {isLeader(team.id) && (
                  <span role="img" aria-label={fr.play.leader}>
                    👑{' '}
                  </span>
                )}
                {team.name}
              </span>
              <span>
                {fr.play.teamTotal} : {table.find((s) => s.id === team.id)?.total ?? 0}
              </span>
            </h2>
            <div className="score-grid">
              {players.filter((p) => p.teamId === team.id).map((p) => card(p.id))}
            </div>
          </section>
        ))
      )}

      {game.round && <p className="muted board__hint">{fr.play.tapToFix}</p>}

      <div className="board__actions">
        {over && (
          <button type="button" className="btn btn--primary btn--big" onClick={sessionStore.finish}>
            🏆 {lowestWins ? fr.play.limitReached : fr.play.goalReached}
          </button>
        )}
        {!over && game.round && (
          <button
            type="button"
            className="btn btn--primary btn--big"
            onClick={() => setRoundOpen(true)}
          >
            {fr.play.enterRound(roundNumber)}
          </button>
        )}
        <div className="row">
          <button type="button" className="btn" disabled={!last} onClick={sessionStore.undo}>
            <span aria-hidden="true">↶</span>
            <span aria-live="polite">{undoLabel()}</span>
          </button>
          {!over && (
            <button type="button" className="btn" onClick={finish}>
              🏁 {fr.play.finish}
            </button>
          )}
        </div>
      </div>

      <Dialog
        open={keypadFor !== null}
        title={keypadFor ? `${nameOf(keypadFor)} : ${scores[keypadFor] ?? 0}` : ''}
        onClose={() => setKeypadFor(null)}
      >
        {keypadFor && (
          <Keypad
            total={scores[keypadFor] ?? 0}
            input={input}
            onScore={(delta) => {
              score(keypadFor, delta)
              setKeypadFor(null)
            }}
          />
        )}
      </Dialog>

      {game.round && RoundForm && (
        <Dialog open={roundOpen} title={game.round.title} onClose={() => setRoundOpen(false)}>
          <RoundForm
            players={players}
            quickAdds={game.round.quickAdds}
            preview={preview}
            onSubmit={(event) => {
              if (event) sessionStore.play(event)
              navigator.vibrate?.(15)
              setRoundOpen(false)
            }}
          />
        </Dialog>
      )}

      {game.finalRound && FinalForm && (
        <Dialog open={finalOpen} title={game.finalRound.title} onClose={() => setFinalOpen(false)}>
          <FinalForm
            players={players}
            preview={preview}
            onSubmit={(event) => {
              if (event) sessionStore.play(event)
              sessionStore.finish()
            }}
          />
        </Dialog>
      )}

      <ConfirmDialog
        open={confirmFinish}
        title={fr.play.finishTitle}
        text={fr.play.finishText}
        confirmLabel={fr.play.finish}
        onConfirm={sessionStore.finish}
        onClose={() => setConfirmFinish(false)}
      />
    </div>
  )
}
