import { resolveGroup } from './standings.js'
import { winnerSide } from './result.js'

/**
 * Returns true when all group-stage fixtures have scores.
 */
export function isGroupStageComplete(fixtures) {
  return fixtures
    .filter(fx => fx.stage === 'group')
    .every(fx => fx.homeScore !== null && fx.awayScore !== null)
}

/**
 * True when every group is played and any ties have been broken, so the
 * semi-finals can be seeded.
 */
export function isGroupStageDecided(data) {
  return Object.keys(data.groups).every(group => resolveGroup(data, group).decided)
}

/**
 * Returns true when the whole tournament is complete.
 */
export function isTournamentComplete(fixtures) {
  const fin = fixtures.find(fx => fx.id === 'FIN')
  return fin != null && winnerSide(fin) !== null
}

/**
 * Derive semi-final seedings from group standings.
 * SF1: 1st Group A vs 2nd Group B
 * SF2: 1st Group B vs 2nd Group A
 *
 * @param {object} data - full tournament data object
 * @returns {{ sf1: {home, away}, sf2: {home, away} }}
 */
export function seedKnockout(data) {
  const standingsA = resolveGroup(data, 'A').rows
  const standingsB = resolveGroup(data, 'B').rows

  return {
    sf1: { home: standingsA[0].teamId, away: standingsB[1].teamId },
    sf2: { home: standingsB[0].teamId, away: standingsA[1].teamId },
  }
}

/**
 * Given a played fixture, return the winner's teamId.
 */
export function getWinner(fixture) {
  const side = winnerSide(fixture)
  return side ? fixture[side] : null
}

/**
 * Given a played fixture, return the loser's teamId.
 */
export function getLoser(fixture) {
  const side = winnerSide(fixture)
  return side ? fixture[side === 'home' ? 'away' : 'home'] : null
}

/**
 * Return the champion's teamId: the recorded value if set, otherwise the
 * winner of a played Final. Null while the tournament is still running.
 */
export function getChampion(data) {
  if (data.champion) return data.champion
  if (!isTournamentComplete(data.fixtures)) return null
  const winner = getWinner(resolveBracket(data).final)
  return winner === 'TBD' ? null : winner
}

/**
 * Build the current state of the knockout bracket from data.
 * Returns an object with resolved team IDs (or 'TBD') for each slot.
 */
export function resolveBracket(data) {
  const { fixtures } = data

  const sf1raw = fixtures.find(fx => fx.id === 'SF1')
  const sf2raw = fixtures.find(fx => fx.id === 'SF2')
  const tpl    = fixtures.find(fx => fx.id === '3PL')
  const fin    = fixtures.find(fx => fx.id === 'FIN')

  const seedings = isGroupStageDecided(data) ? seedKnockout(data) : null

  // Build resolved SF objects using seeded team IDs so getWinner/getLoser
  // can return actual teams (not 'TBD') when computing 3PL/FIN.
  const sf1 = sf1raw && {
    home:      seedings?.sf1.home ?? sf1raw.home,
    away:      seedings?.sf1.away ?? sf1raw.away,
    homeScore: sf1raw.homeScore,
    awayScore: sf1raw.awayScore,
    homePens:  sf1raw.homePens ?? null,
    awayPens:  sf1raw.awayPens ?? null,
  }
  const sf2 = sf2raw && {
    home:      seedings?.sf2.home ?? sf2raw.home,
    away:      seedings?.sf2.away ?? sf2raw.away,
    homeScore: sf2raw.homeScore,
    awayScore: sf2raw.awayScore,
    homePens:  sf2raw.homePens ?? null,
    awayPens:  sf2raw.awayPens ?? null,
  }

  return {
    sf1:   sf1 ?? { home: 'TBD', away: 'TBD', homeScore: null, awayScore: null },
    sf2:   sf2 ?? { home: 'TBD', away: 'TBD', homeScore: null, awayScore: null },
    third: {
      home:      sf1 ? (getLoser(sf1)  ?? 'TBD') : 'TBD',
      away:      sf2 ? (getLoser(sf2)  ?? 'TBD') : 'TBD',
      homeScore: tpl?.homeScore ?? null,
      awayScore: tpl?.awayScore ?? null,
      homePens:  tpl?.homePens ?? null,
      awayPens:  tpl?.awayPens ?? null,
    },
    final: {
      home:      sf1 ? (getWinner(sf1) ?? 'TBD') : 'TBD',
      away:      sf2 ? (getWinner(sf2) ?? 'TBD') : 'TBD',
      homeScore: fin?.homeScore ?? null,
      awayScore: fin?.awayScore ?? null,
      homePens:  fin?.homePens ?? null,
      awayPens:  fin?.awayPens ?? null,
    },
  }
}
