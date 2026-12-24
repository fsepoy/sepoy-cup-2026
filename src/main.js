import { fetchTournamentData } from './lib/data.js'
import { fetchEditions, findEdition, currentEdition } from './lib/editions.js'
import { renderHall, romanNumeral } from './components/hall.js'
import { renderHero } from './components/hero.js'
import { renderGroups } from './components/groups.js'
import { renderFixtures } from './components/fixtures.js'
import { renderBracket } from './components/bracket.js'
import { renderChampion } from './components/champion.js'
import { mountThemeToggle } from './components/theme-toggle.js'
import { mountRulesModal } from './components/rules-modal.js'

mountThemeToggle()
mountRulesModal()

// Fade out the loading cover once fonts and the trophy are ready, so nothing
// jumps into place. Never waits more than 2 seconds for them.
async function reveal() {
  const splash = document.getElementById('splash')
  const trophy = document.querySelector('.hero__trophy')
  await Promise.race([
    Promise.allSettled([document.fonts.ready, trophy?.decode()]),
    new Promise(resolve => setTimeout(resolve, 2000)),
  ])
  splash.classList.add('splash--done')
  setTimeout(() => splash.remove(), 300)
}

async function init() {
  // ?edition=N shows a past edition, read-only
  const index = await fetchEditions()
  const wanted = Number(new URLSearchParams(location.search).get('edition'))
  const entry = index.ok ? findEdition(index.data, wanted) ?? currentEdition(index.data) : null

  const { ok, data } = await fetchTournamentData(entry?.path)

  if (!ok) {
    const errEl = document.createElement('div')
    errEl.className = 'loading'
    errEl.innerHTML = '<span>Failed to load tournament data — check your connection and try again.</span>'
    document.getElementById('app').appendChild(errEl)
    await reveal()
    return
  }

  renderHero(document.getElementById('hero'), data)
  renderGroups(document.getElementById('groups'), data)
  renderFixtures(document.getElementById('fixtures'), data)
  renderBracket(document.getElementById('bracket'), data)
  renderChampion(document.getElementById('champion'), data)

  if (entry && entry.edition !== index.data.current) showPastBanner(entry)
  await reveal()

  if (!entry) return
  await renderHall(document.getElementById('hall'), index.data, entry.edition)
}

function showPastBanner(entry) {
  const banner = document.createElement('div')
  banner.className = 'past-banner'
  banner.textContent = `Past edition: Edition ${romanNumeral(entry.edition)} · ${entry.label} `

  const back = document.createElement('a')
  back.href = import.meta.env.BASE_URL
  back.textContent = 'Back to the current edition'
  banner.appendChild(back)

  document.getElementById('app').prepend(banner)
}

init()
