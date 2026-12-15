import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Les styles communs d'abord : ceux des écrans (importés via App) doivent pouvoir les surcharger.
import './styles/tokens.css'
import './styles/base.css'
import { App } from './app/App'

const root = document.getElementById('root')
if (!root) throw new Error('Élément #root introuvable')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
