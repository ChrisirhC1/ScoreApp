/** Empêche la mise en veille tant que la page est visible (Screen Wake Lock API). */

interface Lock {
  release(): Promise<void>
  addEventListener(type: 'release', listener: () => void): void
}

export interface WakeLockEnv {
  wakeLock?: { request(type: 'screen'): Promise<Lock> }
  document: {
    visibilityState: string
    addEventListener(type: 'visibilitychange', listener: () => void): void
    removeEventListener(type: 'visibilitychange', listener: () => void): void
  }
}

/** Retourne la fonction qui rend la main à la mise en veille. */
export function keepScreenAwake(
  { wakeLock, document }: WakeLockEnv,
  onChange: (active: boolean) => void = () => {},
): () => void {
  if (!wakeLock) return () => {}

  let lock: Lock | null = null
  let pending = false
  let stopped = false

  async function request() {
    if (stopped || pending || lock || document.visibilityState !== 'visible') return

    pending = true
    try {
      const acquired = await wakeLock!.request('screen')
      if (stopped) {
        await acquired.release()
        return
      }

      lock = acquired
      onChange(true)
      // Le navigateur reprend le verrou quand la page est masquée.
      acquired.addEventListener('release', () => {
        if (lock !== acquired) return
        lock = null
        onChange(false)
      })
    } catch {
      // Refusé (économie d'énergie, par exemple) : le téléphone suit ses réglages.
    } finally {
      pending = false
    }
  }

  const onVisibility = () => void request()
  document.addEventListener('visibilitychange', onVisibility)
  void request()

  return () => {
    stopped = true
    document.removeEventListener('visibilitychange', onVisibility)
    const held = lock
    lock = null
    held?.release().catch(() => {})
    onChange(false)
  }
}
