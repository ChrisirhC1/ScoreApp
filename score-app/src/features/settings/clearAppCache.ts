/**
 * Retélécharge l'application. Les données de jeu (localStorage) ne sont pas touchées.
 * Ne fait rien si le serveur est injoignable : sans cache, l'app ne s'ouvrirait plus.
 */
export async function clearAppCache(): Promise<boolean> {
  const base = new URL(import.meta.env.BASE_URL, location.href).href

  try {
    // Le paramètre évite que le service worker réponde à la place du serveur.
    const response = await fetch(`${base}index.html?check=${Date.now()}`, { cache: 'no-store' })
    if (!response.ok) return false
  } catch {
    return false
  }

  // Sur github.io, d'autres sites partagent la même origine : on ne touche qu'au nôtre.
  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations()
    await Promise.all(registrations.filter((r) => r.scope === base).map((r) => r.unregister()))
  }
  if ('caches' in window) {
    const names = await caches.keys()
    await Promise.all(names.filter((name) => name.endsWith(base)).map((name) => caches.delete(name)))
  }

  location.reload()
  return true
}
