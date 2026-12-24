import { RAW_BASE, fetchEditions, currentEdition } from './editions.js'

/**
 * Fetch one edition's data from the public GitHub data repo. With no path,
 * the current edition is fetched.
 * Returns { ok: true, data } or { ok: false, error }.
 */
export async function fetchTournamentData(path) {
  try {
    if (!path) {
      const index = await fetchEditions()
      if (!index.ok) throw new Error(index.error)
      path = currentEdition(index.data).path
    }
    const res = await fetch(`${RAW_BASE}${path}?t=${Date.now()}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    const validation = validateData(json)
    if (!validation.valid) {
      return { ok: false, error: `Invalid data: ${validation.errors.join(', ')}` }
    }
    return { ok: true, data: json }
  } catch (err) {
    return { ok: false, error: err.message }
  }
}

/**
 * Validate the tournament data shape.
 * Returns { valid: boolean, errors: string[] }.
 */
export function validateData(json) {
  const errors = []
  if (!json || typeof json !== 'object') { errors.push('root must be object'); return { valid: false, errors } }
  if (!json.meta)     errors.push('missing meta')
  if (!json.groups)   errors.push('missing groups')
  if (!json.teams)    errors.push('missing teams')
  if (!Array.isArray(json.fixtures)) errors.push('fixtures must be array')
  return { valid: errors.length === 0, errors }
}
