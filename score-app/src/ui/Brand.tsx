import { useEffect, useState } from 'react'
import ReactConfetti from 'react-confetti'
import { Link, useLocation } from 'react-router-dom'
import { fr } from '../i18n/fr'

type Party = 'off' | 'on' | 'ending'

/**
 * Titre de l'app, qui ramène à l'accueil. Sur l'accueil, il cache l'easter egg :
 * un appui lance les confettis, un autre les arrête.
 */
export function Brand() {
  const { pathname } = useLocation()
  const [party, setParty] = useState<Party>('off')
  const onHome = pathname === '/'

  useEffect(() => {
    setParty('off')
  }, [pathname])

  return (
    <div className="brand">
      <Link
        className="screen__brand"
        to="/"
        onClick={() => onHome && setParty((p) => (p === 'on' ? 'ending' : 'on'))}
      >
        {fr.appName}
      </Link>
      {party === 'on' && <span className="brand__egg">{fr.easterEgg}</span>}

      {party !== 'off' && (
        <ReactConfetti
          width={window.innerWidth}
          height={window.innerHeight}
          numberOfPieces={200}
          gravity={0.2}
          // En s'arrêtant, les derniers confettis finissent de tomber.
          recycle={party === 'on'}
          onConfettiComplete={() => setParty('off')}
          style={{ position: 'fixed', zIndex: 10 }}
          aria-hidden="true"
        />
      )}
    </div>
  )
}
