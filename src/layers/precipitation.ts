import { H, type Ctx } from './context.ts'

type Flow = { count: number; speed: readonly [number, number]; size: readonly [number, number] }

const flow = (c: Ctx): Flow => {
  const fresh = Math.min(c.card.snow24Cm, 40)
  switch (c.card.precipitation) {
    case 'light':
      return { count: 32, speed: [8, 12], size: [0.8, 2.2] }
    case 'snow':
      return { count: 70 + fresh * 2.5, speed: [5, 9], size: [0.8, 2.2] }
    case 'heavy':
      return { count: 190 + fresh * 2, speed: [3, 5.5], size: [1, 3] }
    case 'rain':
      return { count: 110, speed: [0.6, 1], size: [0.8, 2.2] }
    case 'none':
      return { count: 0, speed: [5, 9], size: [0.8, 2.2] }
  }
}

/** Falling snow or rain, with density from the snowfall and drift from the wind. Not drawn on the off-season card. */
export const precipitation = (c: Ctx): string => {
  if (c.off) return ''
  const { precipitation: kind, windMs } = c.card
  const f = flow(c)
  const n = Math.min(300, Math.round(f.count))
  if (n === 0) return ''
  const r = c.rand('precip')
  const dx = kind === 'rain' ? Math.round(windMs * 3 + 10) : Math.round(windMs * 7)
  const flake = c.state.timeOfDay === 'night' ? '#e8f0ff' : '#ffffff'
  let out = ''
  for (let i = 0; i < n; i++) {
    const d = f.speed[0] + r() * (f.speed[1] - f.speed[0])
    const x = Math.round(-dx + r() * (640 + dx))
    const style = `--d:${d.toFixed(1)}s;--l:-${(r() * d).toFixed(1)}s;--dx:${dx}px;--y0:${Math.round(r() * H)}px`
    out +=
      kind === 'rain'
        ? `<line class="fl" x1="${x}" y1="0" x2="${x + dx * 0.06}" y2="10" stroke="#a8c8f0" stroke-width="1" opacity=".6" style="${style}"/>`
        : `<circle class="fl" cx="${x}" cy="0" r="${(f.size[0] + r() * (f.size[1] - f.size[0])).toFixed(1)}" fill="${flake}" opacity="${(0.6 + r() * 0.35).toFixed(2)}" style="${style}"/>`
  }
  return out
}

/** Snow streaks blown sideways in strong and high wind. */
export const windStreaks = (c: Ctx): string => {
  const { windTier } = c.state
  if (c.off || (windTier !== 'strong' && windTier !== 'high')) return ''
  const q = c.rand('wind')
  const k = Math.round((c.card.windMs - 8) * 1.5)
  let out = ''
  for (let i = 0; i < k; i++) {
    out += `<line class="st" x1="0" y1="${Math.round(20 + q() * 240)}" x2="${Math.round(40 + q() * 60)}" y2="${Math.round(20 + q() * 240)}" stroke="#fff" stroke-width="1" opacity=".35" style="--d:${(1.4 + q() * 1.6).toFixed(1)}s;--l:-${(q() * 3).toFixed(1)}s"/>`
  }
  return out
}
