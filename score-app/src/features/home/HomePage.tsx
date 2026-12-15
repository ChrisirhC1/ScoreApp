import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sessionStore, useSession } from '../../app/stores'
import { findGame, GAMES } from '../../games/registry'
import { fr } from '../../i18n/fr'
import { ConfirmDialog } from '../../ui/Dialog'
import { hueStyle } from '../../ui/hue'
import './home.css'

function CurrentGame() {
  const { session } = useSession()
  const [confirming, setConfirming] = useState(false)
  const game = findGame(session?.gameId)
  if (!session || !game) return null

  return (
    <section className="panel stack resume">
      <div>
        <h2>{session.finished ? fr.home.finishedGame : fr.home.currentGame}</h2>
        <span className="muted">
          {game.name} · {session.setup.players.map((p) => p.name).join(', ')}
        </span>
      </div>
      <div className="row">
        <button type="button" className="btn" onClick={() => setConfirming(true)}>
          {fr.home.drop}
        </button>
        <Link className="btn btn--primary" to={session.finished ? '/result' : '/play'}>
          {session.finished ? fr.home.seeResult : fr.home.resume}
        </Link>
      </div>

      <ConfirmDialog
        open={confirming}
        title={fr.home.dropTitle}
        text={fr.home.dropText}
        confirmLabel={fr.home.drop}
        onConfirm={sessionStore.discard}
        onClose={() => setConfirming(false)}
      />
    </section>
  )
}

export function HomePage() {
  return (
    <>
      <h1 className="home__title">{fr.home.title}</h1>
      <p className="home__subtitle">{fr.home.subtitle}</p>

      <CurrentGame />

      <ul className="game-grid">
        {GAMES.map((game) => (
          <li key={game.id}>
            <Link className="game-card" to={`/game/${game.id}`} style={hueStyle(game.hue)}>
              <span className="game-card__icon" aria-hidden="true">
                {game.icon}
              </span>
              <span className="game-card__name">{game.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
