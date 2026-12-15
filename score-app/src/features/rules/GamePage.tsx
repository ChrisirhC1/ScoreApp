import { Link, Navigate, useParams } from 'react-router-dom'
import { findGame } from '../../games/registry'
import { fr } from '../../i18n/fr'
import { hueStyle } from '../../ui/hue'
import './rules.css'

export function GamePage() {
  const game = findGame(useParams().gameId)
  if (!game) return <Navigate to="/" replace />

  return (
    <div className="stack" style={hueStyle(game.hue)}>
      <Link className="back" to="/">
        ← {fr.common.back}
      </Link>

      <div className="game-hero">
        <span className="game-hero__icon" aria-hidden="true">
          {game.icon}
        </span>
        <h1>{game.name}</h1>
        <p className="muted">{game.tagline}</p>
      </div>

      <section className="panel">
        <h2>{fr.game.howTo}</h2>
        <ul className="rules">
          {game.rules.summary.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        {game.rules.link && (
          <a href={game.rules.link.url} target="_blank" rel="noreferrer">
            {game.rules.link.label} ↗
          </a>
        )}
      </section>

      <Link className="btn btn--primary btn--big" to={`/setup/${game.id}`}>
        {fr.game.play}
      </Link>
    </div>
  )
}
