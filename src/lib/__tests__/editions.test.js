import { describe, it, expect } from 'vitest'
import { validateIndex, currentEdition, findEdition, FALLBACK_INDEX } from '../editions.js'

describe('editions index', () => {
  it('accepts the built-in fallback and finds the current edition', () => {
    expect(validateIndex(FALLBACK_INDEX).valid).toBe(true)
    expect(currentEdition(FALLBACK_INDEX).label).toBe('Winter 2026')
    expect(findEdition(FALLBACK_INDEX, 9)).toBeNull()
  })

  it('rejects a current edition that is not listed', () => {
    expect(validateIndex({ ...FALLBACK_INDEX, current: 3 }).valid).toBe(false)
  })

  it('rejects a data path outside the edition folders', () => {
    const editions = [{ edition: 1, label: 'x', path: '../other-repo/contents/a.json' }]
    expect(validateIndex({ current: 1, editions }).valid).toBe(false)
  })
})
