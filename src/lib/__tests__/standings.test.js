import { describe, it, expect } from 'vitest'
import { calculateStandings, resolveGroup } from '../standings.js'

const teams = ['croatia', 'belgium', 'germany']

function fixture(id, home, away, homeScore, awayScore) {
  return { id, stage: 'group', group: 'A', home, away, homeScore, awayScore }
}

describe('calculateStandings', () => {
  it('returns three rows with zeros when no matches played', () => {
    const rows = calculateStandings(teams, [], 'A')
    expect(rows).toHaveLength(3)
    expect(rows.every(r => r.Pts === 0)).toBe(true)
  })

  it('correctly awards 3pts for a win, 0 for a loss', () => {
    const fixtures = [fixture('GA1', 'croatia', 'belgium', 2, 0)]
    const rows = calculateStandings(teams, fixtures, 'A')
    const cro = rows.find(r => r.teamId === 'croatia')
    const bel = rows.find(r => r.teamId === 'belgium')
    expect(cro.Pts).toBe(3)
    expect(cro.W).toBe(1)
    expect(bel.Pts).toBe(0)
    expect(bel.L).toBe(1)
  })

  it('correctly awards 1pt each for a draw', () => {
    const fixtures = [fixture('GA1', 'croatia', 'belgium', 1, 1)]
    const rows = calculateStandings(teams, fixtures, 'A')
    const cro = rows.find(r => r.teamId === 'croatia')
    const bel = rows.find(r => r.teamId === 'belgium')
    expect(cro.Pts).toBe(1)
    expect(bel.Pts).toBe(1)
    expect(cro.D).toBe(1)
  })

  it('sorts by goal difference as tiebreaker when points equal', () => {
    const fixtures = [
      fixture('GA1', 'croatia', 'belgium', 1, 0),  // CRO 3pts GD+1
      fixture('GA2', 'croatia', 'germany', 0, 1),  // GER 3pts GD+1
      fixture('GA3', 'belgium', 'germany', 0, 0),  // BEL 1pt, GER 1pt
    ]
    // GER: 1W 1D 0L = 4pts, GD +1
    // CRO: 1W 0D 1L = 3pts, GD 0
    // BEL: 0W 1D 1L = 1pt,  GD -1
    const rows = calculateStandings(teams, fixtures, 'A')
    expect(rows[0].teamId).toBe('germany')
    expect(rows[1].teamId).toBe('croatia')
    expect(rows[2].teamId).toBe('belgium')
  })

  it('ignores fixtures from other groups and stages', () => {
    const fixtures = [
      { id: 'GB1', stage: 'group', group: 'B', home: 'england', away: 'france', homeScore: 2, awayScore: 1 },
      { id: 'SF1', stage: 'semi', home: 'croatia', away: 'england', homeScore: 1, awayScore: 0 },
    ]
    const rows = calculateStandings(teams, fixtures, 'A')
    expect(rows.every(r => r.Pts === 0)).toBe(true)
  })
})

describe('resolveGroup tie-breaks', () => {
  // Croatia and Germany finish level on points and goal difference; Croatia scored more.
  const twoWay = [
    fixture('GA1', 'croatia', 'belgium', 3, 1),
    fixture('GA2', 'germany', 'belgium', 2, 0),
    fixture('GA3', 'croatia', 'germany', 0, 0),
  ]
  const allDrawn = [
    fixture('GA1', 'croatia', 'belgium', 1, 1),
    fixture('GA2', 'croatia', 'germany', 1, 1),
    fixture('GA3', 'belgium', 'germany', 1, 1),
  ]
  const tb = (home, away, homeScore, awayScore, extra = {}) =>
    ({ stage: 'tiebreak', group: 'A', home, away, homeScore, awayScore, ...extra })
  const resolve = (fixtures, shootouts) => resolveGroup({ groups: { A: teams }, fixtures, shootouts }, 'A')
  const order = result => result.rows.map(r => r.teamId)

  it('requires a tie-break match even when goals scored differ', () => {
    const result = resolve(twoWay)
    expect(result.decided).toBe(false)
    expect(result.tiebreaks).toHaveLength(1)
  })

  it('puts the tie-break winner first, including on penalties', () => {
    const result = resolve([...twoWay, tb('croatia', 'germany', 1, 1, { homePens: 2, awayPens: 4 })])
    expect(result.decided).toBe(true)
    expect(order(result)).toEqual(['germany', 'croatia', 'belgium'])
  })

  it('does not ask for a tie-break before the group is finished', () => {
    expect(resolve([twoWay[0]]).tiebreaks).toHaveLength(0)
  })

  it('runs a three-match mini tournament for a three-way tie', () => {
    expect(resolve(allDrawn).tiebreaks).toHaveLength(3)
    const result = resolve([...allDrawn,
      tb('croatia', 'belgium', 0, 1), tb('croatia', 'germany', 0, 2), tb('belgium', 'germany', 0, 1)])
    expect(result.decided).toBe(true)
    expect(order(result)).toEqual(['germany', 'belgium', 'croatia'])
  })

  it('needs a shootout order when the mini tournament is also level', () => {
    const drawn = [...allDrawn,
      tb('croatia', 'belgium', 0, 0), tb('croatia', 'germany', 0, 0), tb('belgium', 'germany', 0, 0)]
    expect(resolve(drawn).decided).toBe(false)
    expect(resolve(drawn).shootout).toHaveLength(3)
    const result = resolve(drawn, { A: ['belgium', 'germany', 'croatia'] })
    expect(result.decided).toBe(true)
    expect(order(result)).toEqual(['belgium', 'germany', 'croatia'])
  })
})
