import { flagUrl } from './assets.js'

export function escapeHtml(str) {
  if (str == null) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
}

/**
 * Returns an <img> of the team's flag from public/assets/flags.
 * Falls back to the team's emoji flag if no file is registered.
 * size: 'sm' | 'md' | 'lg' | 'xl'
 */
export function flagIcon(teamId, fallbackEmoji = '', size = 'md') {
  const url = flagUrl(teamId)
  if (!url) return `<span style="font-size:${size === 'lg' ? '32px' : size === 'xl' ? '56px' : '18px'};">${escapeHtml(fallbackEmoji)}</span>`
  return `<img class="fi fi--${size}" src="${url}" alt="" title="${escapeHtml(teamId)}" />`
}
