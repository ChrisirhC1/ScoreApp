import { useEffect, useState } from 'react'
import { keepScreenAwake } from '../../core/wakeLock'

/** Garde l'écran allumé tant que le composant est affiché ; dit si c'est le cas. */
export function useWakeLock(enabled: boolean): boolean {
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (!enabled) return
    return keepScreenAwake({ wakeLock: navigator.wakeLock, document }, setActive)
  }, [enabled])

  return active
}
