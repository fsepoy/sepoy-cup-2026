import { fetchTournamentData } from '../lib/data.js'
import { getChampion } from '../lib/knockout.js'
import { flagIcon, escapeHtml } from '../lib/utils.js'

const ROMAN = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]

export function romanNumeral(n) {
  let out = ''
  for (const [value, numeral] of ROMAN) {
    while (n >= value) { out += numeral; n -= value }
  }
  return out
}

// The champion comes from the index if recorded there, otherwise from the
// edition's own scores, so nothing has to be updated when a Final is played.
async function championOf(entry) {
  if (entry.champion) return { id: entry.champion.toLowerCase(), name: entry.champion }
  const { ok, data } = await fetchTournamentData(entry.path)
  const id = ok ? getChampion(data) : null
  return id ? { id, name: data.teams[id]?.name ?? id } : null
}

export async function renderHall(el, index, viewing) {
  const champions = await Promise.all(index.editions.map(championOf))

  const cards = index.editions.map((entry, i) => {
    const champion = champions[i]
    const isCurrent = entry.edition === index.current
    const href = isCurrent ? import.meta.env.BASE_URL : `?edition=${entry.edition}`
    return `
      <a class="hall__card${entry.edition === viewing ? ' hall__card--viewing' : ''}" href="${escapeHtml(href)}">
        <div class="subheading">Edition ${romanNumeral(entry.edition)} · ${escapeHtml(entry.label)}</div>
        <div class="hall__flag">${champion ? flagIcon(champion.id, '', 'xl') : '🏆'}</div>
        <div class="hall__name">${escapeHtml(champion?.name ?? 'To be decided')}</div>
      </a>`
  }).reverse().join('')

  el.className = 'section section--navy'
  el.innerHTML = `
    <div class="container">
      <div class="section-header"><div class="heading">Hall of Champions</div></div>
      <div class="hall">${cards}</div>
    </div>`
}
