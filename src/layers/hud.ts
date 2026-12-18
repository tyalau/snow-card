import { FONT_FAMILY } from '../font.ts'
import { escapeXml } from '../xml.ts'
import { WEATHER_LOOK, W, type Ctx } from './context.ts'
import { depthIcon, scoreFace, snowflakeIcon, temperatureIcon, weatherIcon, windIcon } from './icons.ts'

const FONT = `font-family="${FONT_FAMILY}"`
const PALE = '#c4d0e8'

const BADGE: Record<string, string> = {
  Great: '#9be35f',
  Good: '#d6e060',
  Marginal: '#f5c85a',
  'Skip it': '#f08a5d',
}

const pill = (x: number, y: number, w: number, h: number): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2 > 12 ? 12 : h / 2}" fill="#0b1226" opacity=".4"/>`

const depthRow = (depthCm: number): string =>
  `<text x="52" y="102"><tspan font-size="34" font-weight="700">${depthCm}</tspan><tspan font-size="12" dx="4" fill="${PALE}">cm base</tspan></text>`

const names = (c: Ctx, jpSuffix: string): string => {
  const { resort } = c.card
  return `<text x="28" y="35" font-size="14" font-weight="700">${escapeXml(resort.nameEn)}</text><text x="272" y="35" font-size="11" text-anchor="end" fill="${PALE}">${escapeXml(resort.prefecture)}</text><text x="28" y="51" font-size="11" fill="${PALE}">${escapeXml(resort.nameJp)}${jpSuffix}</text>`
}

/** The stat pill at the top left: names, depth, and the rows of numbers. The off-season card leaves out the snow and weather rows. */
const statPill = (c: Ctx): string => {
  const { card } = c
  const rows = c.off
    ? `<text x="198" y="84">${card.tempC} °C</text><text x="198" y="104">wind ${card.windMs} m/s</text>`
    : `<text x="198" y="74">${card.snow24Cm > 0 ? '+' : ''}${card.snow24Cm} cm (24h)</text><text x="198" y="90">${card.tempC} °C</text><text x="198" y="106">wind ${card.windMs} m/s</text><text x="198" y="122">${WEATHER_LOOK[card.weather].label}</text>`
  const text = `<g ${FONT} fill="#fff">${names(c, c.off ? ' · off-season' : '')}${depthRow(card.depthCm)}<g font-size="11.5" fill="#e8eefb">${rows}</g></g>`
  if (c.off) {
    return [
      pill(14, 14, 272, 102),
      text,
      depthIcon(34, 78, card.depthCm),
      temperatureIcon(184, 80, card.tempC),
      windIcon(184, 100),
    ].join('')
  }
  return [
    pill(14, 14, 272, 120),
    text,
    depthIcon(34, 78, card.depthCm),
    snowflakeIcon(184, 70),
    temperatureIcon(184, 86, card.tempC),
    windIcon(184, 102),
    weatherIcon(184, 118, card.weather, c.state.timeOfDay),
  ].join('')
}

/** The score pill at the top right, with the rank pill under it. */
const scorePill = (c: Ctx): string => {
  const { card } = c
  if (card.label === 'off') return ''
  const colour = BADGE[card.label] ?? '#fff'
  const badge = `<g ${FONT}><text x="${W - 136}" y="33" font-size="10.5" font-weight="700" letter-spacing=".6" fill="${colour}">${card.label.toUpperCase()}</text><text x="${W - 136}" y="62" fill="#fff"><tspan font-size="28" font-weight="700">${card.score}</tspan><tspan font-size="11" dx="3" fill="${PALE}">/ 100</tspan></text></g>`
  let out = [pill(W - 150, 14, 136, 60), badge, scoreFace(W - 39, 44, card.label)].join('')
  if (card.rank && card.rank.of > 1) {
    out += `${pill(W - 78, 82, 64, 22)}<text ${FONT} x="${W - 46}" y="97" font-size="11" font-weight="600" text-anchor="middle" fill="#fff">#${card.rank.n} of ${card.rank.of}</text>`
  }
  return out
}

/** The depth gauge on the right edge, with a marker at the depth (0 to 200 cm). */
const gauge = (c: Ctx): string => {
  if (c.off) return ''
  const base = 268
  const k = 0.59
  const depth = c.card.depthCm
  const marker = base - Math.min(depth, 200) * k
  // A light outline under the dark gauge keeps it visible where it sits over a dark sky or ridge at night.
  const tick = (v: number, stroke: string, width: number): string =>
    `<line x1="${W - 39}" x2="${W - 29}" y1="${base - v * k}" y2="${base - v * k}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`
  const ticks = [0, 100, 200].map((v) => tick(v, '#fff', 3.6) + tick(v, '#22304f', 1.5)).join('')
  return `<g ${FONT}><rect x="${W - 34}" y="150" width="5" height="118" rx="2" fill="#22304f" stroke="#fff" stroke-width="1.4"/>${ticks}<polygon points="${W - 42},${marker - 4} ${W - 42},${marker + 4} ${W - 34},${marker}" fill="#ff7a3d"/><text x="${W - 46}" y="${marker + 4}" text-anchor="end" font-size="10" font-weight="700" fill="#14203d" stroke="${c.snowColor}" stroke-width="3" paint-order="stroke">${depth}</text></g>`
}

/** The caption and the footnote at the bottom left, in dark text on the snow and white with an outline on the bare ground. */
const texts = (c: Ctx): string => {
  const { card } = c
  const halo = 'stroke="#0b1226" stroke-opacity=".4" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"'
  const captionStyle = c.off ? `fill="#fff" opacity=".95" ${halo}` : 'fill="#14213d" opacity=".85"'
  const noteStyle = c.off ? `fill="#fff" opacity=".9" ${halo}` : 'fill="#14213d" opacity=".6"'
  const age = card.stale ? `Last updated ${card.stale.hoursAgo}h ago · ` : ''
  const note = `${age}Modelled data · Open-Meteo · ${card.time.slice(11, 16)} JST`
  return (
    `<text ${FONT} x="16" y="243" font-size="15" font-weight="600" ${captionStyle}>${escapeXml(card.caption)}</text>` +
    `<text ${FONT} x="16" y="262.5" font-size="9.5" ${noteStyle}>${escapeXml(note)}</text>`
  )
}

export const hud = (c: Ctx): string => statPill(c) + scorePill(c) + gauge(c) + texts(c)
