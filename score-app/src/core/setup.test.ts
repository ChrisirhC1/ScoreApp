import { describe, expect, it } from 'vitest'
import {
  addPlayer,
  removePlayer,
  setTeamCount,
  shuffleTeams,
  validateRoster,
  type Roster,
} from './setup'

const teamName = (n: number) => `Équipe ${n}`

const rosterOf = (...names: string[]) =>
  names.reduce<Roster>((r, name) => addPlayer(r, name, 16), { players: [], teams: [] })

const sizes = (roster: Roster) =>
  roster.teams.map((t) => roster.players.filter((p) => p.teamId === t.id).length)

describe('joueurs', () => {
  it('nettoie le nom et refuse vides, doublons et dépassements', () => {
    let roster = rosterOf('  alice ')
    roster = addPlayer(roster, 'ALICE', 16)
    roster = addPlayer(roster, '   ', 16)
    roster = addPlayer(roster, 'Bob', 1)

    expect(roster.players.map((p) => p.name)).toEqual(['Alice'])
  })

  it('ne réutilise pas un identifiant pris après une suppression', () => {
    const roster = addPlayer(removePlayer(rosterOf('A', 'B', 'C'), 'p1'), 'D', 16)

    expect(new Set(roster.players.map((p) => p.id)).size).toBe(3)
  })
})

describe('équipes', () => {
  it('répartit les joueurs, puis place les nouveaux dans l’équipe la moins remplie', () => {
    let roster = setTeamCount(rosterOf('A', 'B', 'C'), 2, teamName)
    expect(sizes(roster)).toEqual([2, 1])

    roster = addPlayer(roster, 'D', 16)
    expect(sizes(roster)).toEqual([2, 2])
  })

  it('replace les joueurs d’une équipe retirée, sans laisser d’orphelin', () => {
    const three = setTeamCount(rosterOf('A', 'B', 'C', 'D', 'E', 'F'), 3, teamName)
    const two = setTeamCount(three, 2, teamName)

    expect(two.teams.map((t) => t.id)).toEqual(['t1', 't2'])
    expect(sizes(two)).toEqual([3, 3])
  })

  it('retire les équipes proprement', () => {
    const roster = setTeamCount(setTeamCount(rosterOf('A', 'B'), 2, teamName), 0, teamName)

    expect(roster.teams).toEqual([])
    expect(roster.players.every((p) => p.teamId === undefined)).toBe(true)
  })

  it('mélange en gardant des équipes équilibrées', () => {
    const roster = setTeamCount(rosterOf('A', 'B', 'C', 'D', 'E'), 2, teamName)
    const shuffled = shuffleTeams(roster, () => 0.2)

    expect(sizes(shuffled)).toEqual([3, 2])
    expect(shuffled.players.map((p) => p.name)).toEqual(['A', 'B', 'C', 'D', 'E'])
  })
})

describe('validateRoster', () => {
  it.each([
    ['tooFewPlayers', rosterOf('A')],
    ['emptyTeam', setTeamCount(rosterOf('A', 'B'), 3, teamName)],
    [
      'duplicateName',
      { teams: [], players: [{ id: 'p1', name: 'A' }, { id: 'p2', name: 'a ' }] },
    ],
    ['emptyName', { teams: [], players: [{ id: 'p1', name: 'A' }, { id: 'p2', name: ' ' }] }],
    [null, rosterOf('A', 'B')],
  ])('%s', (expected, roster) => {
    expect(validateRoster(roster, 2)).toBe(expected)
  })
})
