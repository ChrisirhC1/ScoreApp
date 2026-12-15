import { getBrowserStore } from '../core/storage/storage'

export type Theme = 'dark' | 'light'

/** Même clé que le script d'index.html, qui applique le thème avant le premier rendu. */
const THEME_KEY = 'theme'
const BROWSER_BAR_COLOR: Record<Theme, string> = { dark: '#0d0d1a', light: '#f0f2ff' }

export function getCurrentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BROWSER_BAR_COLOR[theme])

  try {
    getBrowserStore()?.setItem(THEME_KEY, theme)
  } catch {
    // Le thème reste appliqué pour cette visite.
  }
}
