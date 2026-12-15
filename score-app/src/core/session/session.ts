import { isRecord } from '../storage/storage'
import type { GameEngine, GameEvent, Setup } from '../types'

export const CURRENT_GAME_KEY = 'scoreapp:currentGame'

export interface Session {
  gameId: string
  setup: Setup
  events: GameEvent[]
  finished: boolean
}

export function replay<State>(engine: GameEngine<State>, session: Session): State {
  return session.events.reduce(
    (state, event) => engine.apply(state, event, session.setup),
    engine.init(session.setup),
  )
}

const isText = (v: unknown): v is string => typeof v === 'string'

function isSetup(value: unknown): value is Setup {
  if (!isRecord(value)) return false
  const { players, teams, options } = value
  if (!Array.isArray(players) || !Array.isArray(teams) || !isRecord(options)) return false

  return (
    players.length > 0 &&
    players.every(
      (p) =>
        isRecord(p) && isText(p.id) && isText(p.name) && (p.teamId === undefined || isText(p.teamId)),
    ) &&
    teams.every((t) => isRecord(t) && isText(t.id) && isText(t.name)) &&
    Object.values(options).every((v) => ['string', 'number', 'boolean'].includes(typeof v))
  )
}

function isEvent(value: unknown): value is GameEvent {
  if (!isRecord(value)) return false
  if (value.type === 'score') return isText(value.playerId) && Number.isFinite(value.delta)

  return (
    value.type === 'round' &&
    isRecord(value.scores) &&
    Object.values(value.scores).every((score) => Number.isFinite(score)) &&
    (value.closerId === undefined || isText(value.closerId)) &&
    (value.final === undefined || typeof value.final === 'boolean')
  )
}

export function isSession(value: unknown): value is Session {
  return (
    isRecord(value) &&
    isText(value.gameId) &&
    typeof value.finished === 'boolean' &&
    isSetup(value.setup) &&
    Array.isArray(value.events) &&
    value.events.every(isEvent)
  )
}
