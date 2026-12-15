import { useRegisterSW } from 'virtual:pwa-register/react'
import { fr } from '../i18n/fr'

/** Propose de passer à la nouvelle version quand elle a été téléchargée. */
export function UpdateBanner() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // Une app installée reste souvent en mémoire : on revérifie quand elle revient.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration?.update().catch(() => {})
      })
    },
  })

  if (!needRefresh) return null

  return (
    <div className="panel update-banner" role="status">
      <span>{fr.update.available}</span>
      <button type="button" className="btn btn--primary" onClick={() => updateServiceWorker(true)}>
        {fr.update.apply}
      </button>
    </div>
  )
}
