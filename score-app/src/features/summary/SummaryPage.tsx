import { useState } from 'react'
import Confetti from 'react-confetti'
import { Navigate, useNavigate } from 'react-router-dom'
import { sessionStore, useSession } from '../../app/stores'
import { replay, type Session } from '../../core/session/session'
import { standings } from '../../core/standings'
import { findGame } from '../../games/registry'
import type { GameDefinition } from '../../games/types'
import { fr } from '../../i18n/fr'
import './summary.css'

const MEDALS = ['🥇', '🥈', '🥉']

export function SummaryPage() {
  const { session } = useSession()
  const game = findGame(session?.gameId)

  if (!session || !game) return <Navigate to="/" replace />
  if (!session.finished) return <Navigate to="/play" replace />

  return <Result session={session} game={game} />
}

function Result({ session, game }: { session: Session; game: GameDefinition }) {
  const navigate = useNavigate()
  const [confetti] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  const { setup } = session
  const scores = game.engine.scores(replay(game.engine, session))
  const table = standings(setup, scores, game.engine.ranking(setup.options))
  const input = game.input(setup.options)
  const winners = table.filter((s) => s.rank === 1).map((s) => s.name)

  return (
    <div className="stack">
      {confetti && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={250}
          style={{ position: 'fixed' }}
          aria-hidden="true"
        />
      )}

      <div className="result__hero">
        <span className="result__trophy" aria-hidden="true">
          🏆
        </span>
        <h1>
          {winners.length === 1
            ? fr.summary.winner(winners[0]!)
            : fr.summary.tie(winners.join(', '))}
        </h1>
      </div>

      <ol className="ranking" aria-label={fr.summary.ranking}>
        {table.map((line) => (
          <li key={line.id} className={`panel ranking__line ${line.rank === 1 ? 'is-first' : ''}`}>
            <span className="ranking__rank">{MEDALS[line.rank - 1] ?? line.rank}</span>
            <span className="ranking__name">
              {line.name}
              {setup.teams.length > 0 && (
                <small className="muted">
                  {line.members.map((m) => `${m.player.name} ${m.score}`).join(' · ')}
                </small>
              )}
            </span>
            <span className="ranking__total">
              {line.total} <small className="muted">{input.unit(line.total)}</small>
            </span>
          </li>
        ))}
      </ol>

      <button type="button" className="btn btn--primary btn--big" onClick={sessionStore.rematch}>
        🔁 {fr.summary.rematch}
      </button>
      <div className="row">
        <button type="button" className="btn" onClick={sessionStore.reopen}>
          {fr.summary.fix}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            sessionStore.discard()
            navigate('/')
          }}
        >
          {fr.summary.newGame}
        </button>
      </div>
    </div>
  )
}
