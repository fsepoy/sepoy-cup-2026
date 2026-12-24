// The list of editions lives in editions.json in the data repo. It says which
// edition is being played and where each edition's data file is, so a new
// edition needs no code change.

const OWNER = 'fsepoy'
const DATA_REPO = 'sepoy-cup-data'

export const RAW_BASE = `https://raw.githubusercontent.com/${OWNER}/${DATA_REPO}/main/`

// Used only while editions.json does not exist in the data repo (HTTP 404)
export const FALLBACK_INDEX = {
  current: 2,
  editions: [
    { edition: 1, label: 'Summer 2026', champion: 'Belgium', path: '2026/fc24/summer-2026-data.json' },
    { edition: 2, label: 'Winter 2026', champion: null, path: '2026/fc26/winter-2026-data.json' },
  ],
}

const SAFE_PATH = /^\d{4}\/[\w-]+\/[\w-]+\.json$/

let cached = null

/** Returns { valid, errors } for the contents of editions.json. */
export function validateIndex(json) {
  const errors = []
  if (!json || !Array.isArray(json.editions)) return { valid: false, errors: ['editions must be array'] }
  for (const e of json.editions) {
    if (!Number.isInteger(e?.edition)) errors.push('edition must be a number')
    if (typeof e?.label !== 'string') errors.push('label must be text')
    if (!SAFE_PATH.test(e?.path ?? '')) errors.push(`bad path: ${e?.path}`)
  }
  if (!json.editions.some(e => e?.edition === json.current)) errors.push('current is not a listed edition')
  return { valid: errors.length === 0, errors }
}

export function findEdition(index, number) {
  return index.editions.find(e => e.edition === number) ?? null
}

export function currentEdition(index) {
  return findEdition(index, index.current)
}

/**
 * Fetch the edition list. A successful result is cached, so one page always
 * reads and writes the same data file.
 * Returns { ok, data, error }.
 */
export async function fetchEditions() {
  if (cached) return cached
  try {
    const res = await fetch(`${RAW_BASE}editions.json?t=${Date.now()}`)
    if (res.status === 404) return (cached = { ok: true, data: FALLBACK_INDEX, error: null })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    const { valid, errors } = validateIndex(json)
    if (!valid) throw new Error(`Invalid editions.json: ${errors.join(', ')}`)
    return (cached = { ok: true, data: json, error: null })
  } catch (err) {
    return { ok: false, data: null, error: err.message }
  }
}
