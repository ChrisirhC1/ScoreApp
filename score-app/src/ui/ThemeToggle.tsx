import { useState } from 'react'
import { fr } from '../i18n/fr'
import { applyTheme, getCurrentTheme } from './theme'

export function ThemeToggle() {
  const [theme, setTheme] = useState(getCurrentTheme)
  const next = theme === 'dark' ? 'light' : 'dark'

  const toggle = () => {
    applyTheme(next)
    setTheme(next)
  }

  return (
    <button
      type="button"
      className="icon-button"
      onClick={toggle}
      aria-label={next === 'light' ? fr.theme.toLight : fr.theme.toDark}
    >
      <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
    </button>
  )
}
