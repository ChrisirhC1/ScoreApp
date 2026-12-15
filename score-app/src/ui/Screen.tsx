import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { fr } from '../i18n/fr'
import { Brand } from './Brand'
import { ThemeToggle } from './ThemeToggle'

/** Gabarit commun à tous les écrans : barre du haut et contenu centré. */
export function Screen({ children }: { children: ReactNode }) {
  return (
    <div className="screen">
      <header className="screen__bar">
        <Brand />
        <nav className="screen__tools">
          <ThemeToggle />
          <Link className="icon-button" to="/settings" aria-label={fr.settings.title}>
            <span aria-hidden="true">⚙️</span>
          </Link>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  )
}
