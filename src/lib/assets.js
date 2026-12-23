// Registry of the files in public/assets. Add new assets here so components
// never hardcode paths. Files are kept after a tournament ends for reuse.

const BASE = `${import.meta.env.BASE_URL}assets/`

// Team ID -> flag file in public/assets/flags (from flag-icons, MIT)
const FLAG_FILES = {
  argentina: 'ar',
  belgium:   'be',
  brazil:    'br',
  croatia:   'hr',
  england:   'gb-eng',
  france:    'fr',
  germany:   'de',
  spain:     'es',
}

export const TROPHIES = {
  cup:    `${BASE}trophies/trophy-cup.png`,
  legacy: `${BASE}trophies/trophy-legacy.png`,
}

export function flagUrl(teamId) {
  return Object.hasOwn(FLAG_FILES, teamId) ? `${BASE}flags/${FLAG_FILES[teamId]}.svg` : null
}
