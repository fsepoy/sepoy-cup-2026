import { winnerSide } from './result.js'

/**
 * Calculate group standings from fixtures.
 *
 * @param {string[]} teamIds  - ordered list of team IDs in the group
 * @param {object[]} fixtures - all tournament fixtures
 * @param {string}   group    - 'A' or 'B'
 * @returns {object[]} sorted standings rows
 */
export function calculateStandings(teamIds, fixtures, group) {
  const rows = Object.fromEntries(
    teamIds.map(id => [id, { teamId: id, P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, GD: 0, Pts: 0 }])
  )

  for (const fx of fixtures) {
    if (fx.stage !== 'group' || fx.group !== group) continue
    if (fx.homeScore === null || fx.awayScore === null) continue

    const h = rows[fx.home]
    const a = rows[fx.away]
    if (!h || !a) continue

    const hs = Number(fx.homeScore)
    const as = Number(fx.awayScore)

    h.P++; a.P++
    h.GF += hs; h.GA += as; h.GD += hs - as
    a.GF += as; a.GA += hs; a.GD += as - hs

    if (hs > as)      { h.W++; h.Pts += 3; a.L++ }
    else if (hs < as) { a.W++; a.Pts += 3; h.L++ }
    else              { h.D++; h.Pts++; a.D++; a.Pts++ }
  }

  return Object.values(rows).sort(compareRows)
}

/**
 * Points then goal difference. Teams level on both are NOT separated here: they
 * keep their listed order until a tie-break decides them (see resolveGroup).
 */
function compareRows(a, b) {
  if (b.Pts !== a.Pts) return b.Pts - a.Pts
  return b.GD - a.GD
}

const samePair = (fx, a, b) =>
  (fx.home === a && fx.away === b) || (fx.home === b && fx.away === a)

/** The saved tie-break match between two teams, or a blank one still to play. */
function tiebreakFixture(data, group, a, b, needsWinner) {
  const saved = data.fixtures.find(fx => fx.stage === 'tiebreak' && fx.group === group && samePair(fx, a, b))
  const blank = {
    id: `TB-${group}-${a}-${b}`, stage: 'tiebreak', group, home: a, away: b,
    date: null, homeScore: null, awayScore: null,
  }
  return { ...(saved ?? blank), needsWinner }
}

/**
 * Final state of a group under the tie-break rules.
 *
 * Two teams level on points and goal difference play one tie-break match.
 * Three level teams play a mini tournament (points, goal difference, goals
 * scored); any still level after that go to a sudden-death shootout, recorded
 * as a finishing order in data.shootouts[group].
 *
 * @returns {{ rows: object[], complete: boolean, decided: boolean,
 *             tiebreaks: object[], shootout: string[] | null }}
 */
export function resolveGroup(data, group) {
  const groupFixtures = data.fixtures.filter(fx => fx.stage === 'group' && fx.group === group)
  const complete = groupFixtures.length > 0 &&
    groupFixtures.every(fx => fx.homeScore !== null && fx.awayScore !== null)

  let rows = calculateStandings(data.groups[group], data.fixtures, group)
  const tiebreaks = []
  let shootout = null
  let decided = complete

  if (!complete) return { rows, complete, decided, tiebreaks, shootout }

  const clusters = []
  for (const row of rows) {
    const last = clusters.at(-1)
    if (last && compareRows(last[0], row) === 0) last.push(row)
    else clusters.push([row])
  }

  rows = clusters.flatMap(cluster => {
    if (cluster.length === 1) return cluster

    if (cluster.length === 2) {
      const match = tiebreakFixture(data, group, cluster[0].teamId, cluster[1].teamId, true)
      tiebreaks.push(match)
      const side = winnerSide(match)
      if (!side) { decided = false; return cluster }
      return cluster[0].teamId === match[side] ? cluster : [cluster[1], cluster[0]]
    }

    const ids = cluster.map(r => r.teamId)
    const matches = []
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        matches.push(tiebreakFixture(data, group, ids[i], ids[j], false))
      }
    }
    tiebreaks.push(...matches)
    if (matches.some(fx => fx.homeScore === null || fx.awayScore === null)) {
      decided = false
      return cluster
    }

    const mini = calculateStandings(ids, matches.map(fx => ({ ...fx, stage: 'group' })), group)
    const compareMini = (a, b) => compareRows(a, b) || b.GF - a.GF
    const order = data.shootouts?.[group] ?? []
    mini.sort((a, b) => compareMini(a, b) || order.indexOf(a.teamId) - order.indexOf(b.teamId))

    const level = mini.filter(a => mini.some(b => b !== a && compareMini(a, b) === 0))
    if (level.length) {
      shootout = level.map(r => r.teamId)
      if (!shootout.every(id => order.includes(id))) decided = false
    }
    return mini.map(m => cluster.find(r => r.teamId === m.teamId))
  })

  return { rows, complete, decided, tiebreaks, shootout }
}
