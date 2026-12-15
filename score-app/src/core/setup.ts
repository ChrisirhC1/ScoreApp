/** Préparation d'une partie : joueurs et équipes. Fonctions pures. */
import type { Player, Team } from './types'

export const MAX_NAME_LENGTH = 20
export const MIN_TEAMS = 2
export const MAX_TEAMS = 6

export interface Roster {
  players: Player[]
  teams: Team[]
}

export type RosterError = 'tooFewPlayers' | 'emptyName' | 'duplicateName' | 'emptyTeam'

const normalize = (name: string) => name.trim().toLocaleLowerCase('fr')

export function cleanName(name: string): string {
  const trimmed = name.trim().slice(0, MAX_NAME_LENGTH)
  return trimmed.charAt(0).toLocaleUpperCase('fr') + trimmed.slice(1)
}

export function hasPlayer(roster: Roster, name: string): boolean {
  return roster.players.some((p) => normalize(p.name) === normalize(name))
}

function smallestTeamId(players: Player[], teams: Team[]): string | undefined {
  const size = (id: string) => players.filter((p) => p.teamId === id).length
  return [...teams].sort((a, b) => size(a.id) - size(b.id))[0]?.id
}

export function addPlayer(roster: Roster, name: string, maxPlayers: number): Roster {
  if (!name.trim() || roster.players.length >= maxPlayers || hasPlayer(roster, name)) return roster

  let n = roster.players.length + 1
  while (roster.players.some((p) => p.id === `p${n}`)) n++

  const teamId = smallestTeamId(roster.players, roster.teams)
  const player: Player = { id: `p${n}`, name: cleanName(name), ...(teamId && { teamId }) }

  return { ...roster, players: [...roster.players, player] }
}

function updatePlayer(roster: Roster, id: string, changes: Partial<Player>): Roster {
  return { ...roster, players: roster.players.map((p) => (p.id === id ? { ...p, ...changes } : p)) }
}

export const renamePlayer = (roster: Roster, id: string, name: string) =>
  updatePlayer(roster, id, { name: name.slice(0, MAX_NAME_LENGTH) })

export const assignTeam = (roster: Roster, id: string, teamId: string) =>
  updatePlayer(roster, id, { teamId })

export const removePlayer = (roster: Roster, id: string): Roster => ({
  ...roster,
  players: roster.players.filter((p) => p.id !== id),
})

export const renameTeam = (roster: Roster, id: string, name: string): Roster => ({
  ...roster,
  teams: roster.teams.map((t) =>
    t.id === id ? { ...t, name: name.slice(0, MAX_NAME_LENGTH) } : t,
  ),
})

/**
 * 0 désactive les équipes. Les identifiants restent contigus (t1, t2, …) car on
 * n'ajoute et ne retire que la dernière ; ses joueurs sont replacés ailleurs.
 */
export function setTeamCount(
  roster: Roster,
  count: number,
  teamName: (n: number) => string,
): Roster {
  if (count <= 0) {
    return { teams: [], players: roster.players.map((p) => ({ id: p.id, name: p.name })) }
  }

  const size = Math.min(MAX_TEAMS, Math.max(MIN_TEAMS, count))
  const teams = Array.from(
    { length: size },
    (_, i) => roster.teams[i] ?? { id: `t${i + 1}`, name: teamName(i + 1) },
  )

  // Passer de « sans équipes » à « avec équipes » répartit tout le monde à tour de rôle.
  if (roster.teams.length === 0) {
    return { teams, players: roster.players.map((p, i) => ({ ...p, teamId: `t${(i % size) + 1}` })) }
  }

  // Les joueurs orphelins sont replacés un par un, pour que les tailles restent équilibrées.
  const players = roster.players.map((p): Player => ({ ...p }))
  for (const player of players) {
    if (!teams.some((t) => t.id === player.teamId)) player.teamId = smallestTeamId(players, teams)
  }
  return { teams, players }
}

/** Mélange les joueurs en équipes de tailles égales (à un joueur près). */
export function shuffleTeams(roster: Roster, random: () => number = Math.random): Roster {
  if (roster.teams.length === 0) return roster

  const order = roster.players.map((p) => p.id)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j]!, order[i]!]
  }

  return {
    ...roster,
    players: roster.players.map((p) => ({
      ...p,
      teamId: roster.teams[order.indexOf(p.id) % roster.teams.length]!.id,
    })),
  }
}

export function validateRoster(roster: Roster, minPlayers: number): RosterError | null {
  const names = roster.players.map((p) => normalize(p.name))

  if (roster.players.length < minPlayers) return 'tooFewPlayers'
  if (names.some((name) => !name)) return 'emptyName'
  if (new Set(names).size !== names.length) return 'duplicateName'
  if (roster.teams.some((t) => !roster.players.some((p) => p.teamId === t.id))) return 'emptyTeam'

  return null
}
