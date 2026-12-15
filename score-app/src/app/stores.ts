/** Instances branchées sur le localStorage du téléphone, et leurs hooks React. */
import { useSyncExternalStore } from 'react'
import { CURRENT_GAME_KEY, isSession } from '../core/session/session'
import { createSessionStore } from '../core/session/sessionStore'
import { createRecentPlayers } from '../core/storage/recentPlayers'
import { createSettings } from '../core/storage/settings'
import { createSlot, getBrowserStore } from '../core/storage/storage'
import { findGame } from '../games/registry'

const backend = getBrowserStore()

export const sessionStore = createSessionStore(
  createSlot(backend, CURRENT_GAME_KEY, isSession),
  (gameId) => findGame(gameId)?.engine,
)

export const recentPlayers = createRecentPlayers(backend)
export const settings = createSettings(backend)

export const useSession = () =>
  useSyncExternalStore(sessionStore.subscribe, sessionStore.getSnapshot)
