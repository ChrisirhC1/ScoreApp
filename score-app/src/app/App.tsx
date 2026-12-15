import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { HomePage } from '../features/home/HomePage'
import { PlayPage } from '../features/play/PlayPage'
import { GamePage } from '../features/rules/GamePage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { SetupPage } from '../features/setup/SetupPage'
import { SummaryPage } from '../features/summary/SummaryPage'
import { Screen } from '../ui/Screen'
import { UpdateBanner } from './UpdateBanner'

function ScrollToTop() {
  const { pathname } = useLocation()
  // Accolades obligatoires : les Chrome récents renvoient une promesse depuis scrollTo,
  // que React prendrait pour une fonction de nettoyage.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// HashRouter : GitHub Pages renverrait une 404 au rechargement d'une route classique.
export function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Screen>
        <UpdateBanner />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/game/:gameId" element={<GamePage />} />
          <Route path="/setup/:gameId" element={<SetupPage />} />
          <Route path="/play" element={<PlayPage />} />
          <Route path="/result" element={<SummaryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Screen>
    </HashRouter>
  )
}
