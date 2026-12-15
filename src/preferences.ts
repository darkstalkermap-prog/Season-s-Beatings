export const quality = ['Low', 'Medium', 'High']
const store = 'seasons-beatings.settings.v1'
const defaults = {
  labels: 'auto' as 'auto' | 'ps' | 'xbox',
  music: 35,
  effects: 70,
  muted: false,
  graphics: 1,
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
  shake: !matchMedia('(prefers-reduced-motion: reduce)').matches,
  shadows: true,
  contrast: false,
  fps: false,
  wide: false,
}
export const prefs = { ...defaults }
try {
  const saved = JSON.parse(localStorage.getItem(store) || '{}')
  for (const [key, value] of Object.entries(defaults)) {
    const v = saved[key]
    if (key === 'labels' && !['auto', 'ps', 'xbox'].includes(v)) continue
    if (typeof v !== typeof value) continue
    if (typeof v === 'number' && (!Number.isInteger(v) || v < 0 || v > (key === 'graphics' ? 2 : 100)))
      continue
    Object.assign(prefs, { [key]: v })
  }
} catch {
  /* Storage can be unavailable in embeds. */
}

export function save() {
  try {
    localStorage.setItem(store, JSON.stringify(prefs))
  } catch {
    /* keep session settings */
  }
}
