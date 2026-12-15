import { useEffect, useState } from 'react'

const VISIBLE_MS = 3000

/** Cumule les variations d'un score et les efface après quelques secondes de calme. */
export function useRecentDelta(total: number): number {
  const [recent, setRecent] = useState({ total, delta: 0 })

  // Ajustement pendant le rendu : https://react.dev/learn/you-might-not-need-an-effect
  if (recent.total !== total) {
    setRecent({ total, delta: recent.delta + total - recent.total })
  }

  useEffect(() => {
    if (recent.delta === 0) return
    const timeout = setTimeout(() => setRecent((r) => ({ ...r, delta: 0 })), VISIBLE_MS)
    return () => clearTimeout(timeout)
  }, [recent])

  return recent.delta
}
