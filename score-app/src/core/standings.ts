import type { Player, Ranking, Setup } from './types'

export interface Standing {
  /** Identifiant d'équipe ou de joueur. */
  id: string
  name: string
  total: number
  /** Les ex æquo partagent le même rang (1, 1, 3). */
  rank: number
  members: { player: Player; score: number }[]
}

/** Classement par équipe s'il y en a, sinon par joueur. */
export function standings(
  setup: Setup,
  scores: Record<string, number>,
  ranking: Ranking,
): Standing[] {
  const member = (player: Player) => ({ player, score: scores[player.id] ?? 0 })

  const competitors =
    setup.teams.length > 0
      ? setup.teams.map((team) => ({
          id: team.id,
          name: team.name,
          members: setup.players.filter((p) => p.teamId === team.id).map(member),
        }))
      : setup.players.map((p) => ({ id: p.id, name: p.name, members: [member(p)] }))

  const sorted = competitors
    .map((c) => ({ ...c, total: c.members.reduce((sum, m) => sum + m.score, 0) }))
    .sort((a, b) => (ranking === 'highest' ? b.total - a.total : a.total - b.total))

  return sorted.map((c) => ({
    ...c,
    rank: sorted.findIndex((other) => other.total === c.total) + 1,
  }))
}
