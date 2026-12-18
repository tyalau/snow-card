import { CLOUD, mix, SKY, W, type Ctx } from './context.ts'
import { backCrest } from './ridge.ts'

const gradient = (c: Ctx): string => {
  const { timeOfDay } = c.state
  const gray = timeOfDay === 'night' ? '#141b30' : '#7d8795'
  const top = mix(SKY[timeOfDay][0], gray, c.cloudFraction * 0.65)
  return `<linearGradient id="${c.uid}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${c.skyBottom}"/></linearGradient>`
}

/** The gradient definitions the sky, haze and frost use. */
export const skyDefs = (c: Ctx): string => {
  const fog = mix(CLOUD[c.state.timeOfDay], c.skyBottom, 0.35)
  return [
    gradient(c),
    `<radialGradient id="${c.uid}g"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="${c.uid}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fog}" stop-opacity="0"/><stop offset=".5" stop-color="${fog}" stop-opacity="1"/><stop offset="1" stop-color="${fog}" stop-opacity=".6"/></linearGradient>`,
    `<radialGradient id="${c.uid}v" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#d7ecff" stop-opacity="0"/><stop offset="1" stop-color="#d7ecff" stop-opacity=".55"/></radialGradient>`,
  ].join('')
}

/** How visible the sun, moon and stars are: full when clear, dimmed when partly cloudy, hidden otherwise. */
const celestialOpacity = (c: Ctx): number => (c.card.weather === 'clear' ? 1 : c.card.weather === 'partly' ? 0.65 : 0)

export const sky = (c: Ctx): string => `<rect width="640" height="280" fill="url(#${c.uid}s)"/>`

/** Stars and moon at night, the sun on its arc by day. */
export const celestial = (c: Ctx): string => {
  const opacity = celestialOpacity(c)
  if (opacity === 0) return ''
  const { timeOfDay, dayFraction } = c.state
  if (timeOfDay === 'night') {
    const r = c.rand('stars')
    let stars = ''
    for (let i = 0; i < 38; i++) {
      stars += `<circle class="tw" cx="${Math.round(r() * W)}" cy="${Math.round(r() * 130)}" r="${(0.6 + r() * 0.9).toFixed(1)}" fill="#fff" style="--d:${(2 + r() * 3).toFixed(1)}s;--l:-${(r() * 4).toFixed(1)}s"/>`
    }
    return (
      `<g opacity="${opacity}">${stars}</g>` +
      `<g opacity="${opacity}"><circle cx="395" cy="62" r="46" fill="url(#${c.uid}g)" opacity=".5"/><circle cx="395" cy="62" r="16" fill="#f6f3e0"/><circle cx="390" cy="58" r="3" fill="#dcd8c0"/><circle cx="400" cy="68" r="2" fill="#dcd8c0"/></g>`
    )
  }
  const x = Math.round(300 + 180 * dayFraction)
  // Low in the sky the sun sits on the back ridge's crest instead of behind it.
  const y = Math.round(Math.min(142 - 82 * Math.sin(Math.PI * dayFraction), backCrest(c)(x) - 8))
  const core = timeOfDay === 'day' ? '#fff6cf' : '#ffd3a0'
  return `<g opacity="${opacity}"><circle cx="${x}" cy="${y}" r="64" fill="url(#${c.uid}g)" opacity=".55"/><circle cx="${x}" cy="${y}" r="22" fill="${core}"/></g>`
}

/** Drifting clouds, more of them as the sky covers over. */
export const clouds = (c: Ctx): string => {
  const { timeOfDay } = c.state
  const r = c.rand('clouds')
  const n = Math.round(c.cloudFraction * 5)
  const color = mix(CLOUD[timeOfDay], timeOfDay === 'night' ? '#222b47' : '#8d96a6', c.cloudFraction * 0.5)
  let out = ''
  for (let i = 0; i < n; i++) {
    out += `<g class="dr" fill="${color}" opacity="${(0.55 + c.cloudFraction * 0.4).toFixed(2)}" style="--d:${Math.round(50 + r() * 60)}s"><g transform="translate(${Math.round(r() * W)} ${Math.round(30 + r() * 70)}) scale(${(0.8 + r() * 0.9).toFixed(2)})"><ellipse rx="46" ry="14"/><ellipse cx="-22" cy="-9" rx="24" ry="13"/><ellipse cx="18" cy="-12" rx="28" ry="15"/></g></g>`
  }
  return out
}

/** The haze that hides the back ridges in fog and, lightly, in heavy snow. */
export const haze = (c: Ctx): string => {
  const { weather } = c.card
  const opacity = weather === 'fog' ? 0.75 : weather === 'heavy' ? 0.3 : weather === 'snow' ? 0.15 : 0
  if (opacity === 0) return ''
  const fog = mix(CLOUD[c.state.timeOfDay], c.skyBottom, 0.35)
  const banks =
    weather === 'fog'
      ? `<g fill="${fog}" opacity=".5"><ellipse class="dr" style="--d:30s" cx="200" cy="150" rx="260" ry="22"/><ellipse class="dr" style="--d:42s" cx="470" cy="190" rx="280" ry="20"/></g>`
      : ''
  return `<rect y="70" width="640" height="170" fill="url(#${c.uid}f)" opacity="${opacity}"/>${banks}`
}
