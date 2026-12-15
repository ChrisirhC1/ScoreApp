import { useState } from 'react'
import { Link } from 'react-router-dom'
import { recentPlayers, sessionStore, settings } from '../../app/stores'
import { fr } from '../../i18n/fr'
import { ConfirmDialog } from '../../ui/Dialog'
import { clearAppCache } from './clearAppCache'
import './settings.css'

const t = fr.settings

export function SettingsPage() {
  const [keepAwake, setKeepAwake] = useState(() => settings.get().keepAwake)
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState('')

  const canKeepAwake = 'wakeLock' in navigator
  const installed = window.matchMedia('(display-mode: standalone)').matches

  const toggleKeepAwake = (value: boolean) => {
    settings.save({ keepAwake: value })
    setKeepAwake(value)
  }

  const reload = async () => {
    setMessage(t.reloading)
    if (!(await clearAppCache())) setMessage(t.offline)
  }

  const erase = () => {
    sessionStore.discard()
    recentPlayers.clear()
    settings.clear()
    setKeepAwake(settings.get().keepAwake)
    setConfirming(false)
    setMessage(t.erased)
  }

  return (
    <div className="stack">
      <Link className="back" to="/">
        ← {fr.common.back}
      </Link>
      <h1 className="settings__title">{t.title}</h1>

      <section className="panel stack">
        <h2>{t.screen}</h2>
        <label className="option option--inline">
          <span>
            {t.keepAwake}
            {!canKeepAwake && <small className="muted">{t.unavailable}</small>}
          </span>
          <input
            className="switch"
            type="checkbox"
            role="switch"
            checked={canKeepAwake && keepAwake}
            disabled={!canKeepAwake}
            onChange={(event) => toggleKeepAwake(event.target.checked)}
          />
        </label>
      </section>

      <section className="panel stack">
        <h2>{t.appearance}</h2>
        <button type="button" className="btn" disabled>
          🎨 {t.theme} · {fr.common.comingSoon}
        </button>
      </section>

      <section className="panel stack">
        <h2>{t.storage}</h2>
        <div>
          <button type="button" className="btn btn--big" onClick={reload}>
            {t.clearCache}
          </button>
          <p className="muted settings__help">{t.clearCacheHelp}</p>
        </div>
        <div>
          <button
            type="button"
            className="btn btn--big btn--minus"
            onClick={() => setConfirming(true)}
          >
            {t.erase}
          </button>
          <p className="muted settings__help">{t.eraseHelp}</p>
        </div>
        <p className="settings__message" role="status">
          {message}
        </p>
      </section>

      {!installed && (
        <section className="panel">
          <h2>{t.install}</h2>
          <ul className="settings__list">
            <li>{t.installIos}</li>
            <li>{t.installAndroid}</li>
          </ul>
        </section>
      )}

      <ConfirmDialog
        open={confirming}
        title={t.eraseTitle}
        text={t.eraseHelp}
        confirmLabel={t.erase}
        onConfirm={erase}
        onClose={() => setConfirming(false)}
      />
    </div>
  )
}
