import type { Slot } from '../storage/storage'
import type { GameEngine, GameEvent, Setup } from '../types'
import { replay, type Session } from './session'

export interface SessionSnapshot {
  session: Session | null
  /** Faux si la dernière écriture a échoué : la partie ne survivra pas à un rechargement. */
  saved: boolean
}

/** La partie en cours. Chaque action est écrite immédiatement dans le stockage. */
export function createSessionStore(
  slot: Slot<Session>,
  findEngine: (gameId: string) => GameEngine | undefined,
) {
  const stored = slot.load()
  let snapshot: SessionSnapshot = {
    session: stored && findEngine(stored.gameId) ? stored : null,
    saved: true,
  }
  const listeners = new Set<() => void>()

  function commitState(session: Session | null) {
    let saved = true
    if (session) saved = slot.save(session)
    else slot.clear()

    snapshot = { session, saved }
    listeners.forEach((listener) => listener())
  }

  function update(change: (session: Session) => Session) {
    const { session } = snapshot
    if (!session) return
    const next = change(session)
    if (next !== session) commitState(next)
  }

  return {
    getSnapshot: () => snapshot,

    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },

    start: (gameId: string, setup: Setup) =>
      commitState({ gameId, setup, events: [], finished: false }),

    play: (event: GameEvent) =>
      update((session) => {
        const engine = findEngine(session.gameId)
        if (!engine || session.finished) return session

        const values = event.type === 'score' ? [event.delta] : Object.values(event.scores)
        if (!values.every(Number.isFinite)) return session

        const state = replay(engine, session)
        // Un événement sans effet n'est pas enregistré : « Annuler » doit toujours se voir.
        if (engine.apply(state, event, session.setup) === state) return session

        return { ...session, events: [...session.events, event] }
      }),

    undo: () =>
      update((session) =>
        session.events.length === 0
          ? session
          : { ...session, events: session.events.slice(0, -1), finished: false },
      ),

    finish: () => update((session) => (session.finished ? session : { ...session, finished: true })),

    reopen: () =>
      update((session) => (session.finished ? { ...session, finished: false } : session)),

    rematch: () => update((session) => ({ ...session, events: [], finished: false })),

    discard: () => commitState(null),
  }
}
