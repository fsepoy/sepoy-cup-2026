import { fetchEditions, currentEdition } from './editions.js'

const OWNER = 'fsepoy'
const DATA_REPO = 'sepoy-cup-data'
const API_BASE  = 'https://api.github.com'

// The admin only ever writes to the current edition's file
async function contentsUrl() {
  const index = await fetchEditions()
  if (!index.ok) throw new Error(index.error)
  return `${API_BASE}/repos/${OWNER}/${DATA_REPO}/contents/${currentEdition(index.data).path}`
}

/**
 * Get the current SHA and content of the data file.
 * Returns { ok, sha, content, error }.
 * PAT is passed in — never stored in this module.
 */
export async function getFileMeta(pat) {
  try {
    const res = await fetch(await contentsUrl(), { headers: authHeaders(pat) })
    if (!res.ok) throw new Error(`HTTP ${res.status} — check the token's expiry and access`)
    const json = await res.json()
    const raw = atob(json.content.replace(/\s/g, ''))
    const bytes = Uint8Array.from(raw, c => c.charCodeAt(0))
    const content = JSON.parse(new TextDecoder().decode(bytes))
    return { ok: true, sha: json.sha, content }
  } catch (err) {
    return { ok: false, sha: null, content: null, error: err.message }
  }
}

/**
 * Commit updated tournament data back to the data repo.
 * Returns { ok, error }.
 */
export async function writeData(pat, newData, sha) {
  try {
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(newData, null, 2))))
    const body = JSON.stringify({
      message: `chore: update tournament data ${new Date().toISOString()}`,
      content: encoded,
      sha,
    })
    const res = await fetch(await contentsUrl(), { method: 'PUT', headers: authHeaders(pat), body })
    if (!res.ok) {
      const detail = await res.json().catch(() => ({}))
      throw new Error(detail.message ?? `HTTP ${res.status}`)
    }
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err.message }
  }
}

function authHeaders(pat) {
  return {
    Authorization: `Bearer ${pat}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
  }
}
