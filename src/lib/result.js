/**
 * Which side won a fixture: 'home', 'away', or null when it is unplayed or
 * level with no penalty result.
 */
export function winnerSide(fixture) {
  const { homeScore, awayScore, homePens, awayPens } = fixture
  if (homeScore == null || awayScore == null) return null
  const goals = Number(homeScore) - Number(awayScore)
  if (goals !== 0) return goals > 0 ? 'home' : 'away'
  if (homePens == null || awayPens == null) return null
  const pens = Number(homePens) - Number(awayPens)
  if (pens === 0) return null
  return pens > 0 ? 'home' : 'away'
}
