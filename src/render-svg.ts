import { fontFace, FONT_FAMILY } from './font.ts'
import { buildContext, H, W, WEATHER_LOOK, type Card, type Ctx } from './layers/context.ts'
import { hud } from './layers/hud.ts'
import { overlay } from './layers/overlay.ts'
import { precipitation, windStreaks } from './layers/precipitation.ts'
import { ridge, snowClip } from './layers/ridge.ts'
import { celestial, clouds, haze, sky, skyDefs } from './layers/sky.ts'
import { snowpack } from './layers/snowpack.ts'
import { lift, trees } from './layers/trees-lift.ts'
import { escapeXml } from './xml.ts'

export type { Card }

const ANIMATION = [
  '.fl{animation:fall var(--d) linear infinite;animation-delay:var(--l)}',
  '@keyframes fall{from{transform:translate(0,-20px)}to{transform:translate(var(--dx),310px)}}',
  '.dr{animation:drift var(--d) ease-in-out infinite alternate}',
  '@keyframes drift{from{transform:translateX(-50px)}to{transform:translateX(50px)}}',
  '.tw{animation:tw var(--d) ease-in-out infinite;animation-delay:var(--l)}',
  '@keyframes tw{0%,100%{opacity:.1}50%{opacity:1}}',
  '.sw{transform-box:fill-box;transform-origin:50% 100%;animation:sw var(--d) ease-in-out infinite alternate}',
  '@keyframes sw{from{transform:rotate(calc(var(--a) * -1))}to{transform:rotate(var(--a))}}',
  '.ch{animation:ch 24s linear infinite;animation-delay:var(--l)}',
  '.hold .ch{animation-play-state:paused}',
  '@keyframes ch{from{transform:translate(0,0)}to{transform:translate(var(--cx),var(--cy))}}',
  '.st{animation:st var(--d) linear infinite;animation-delay:var(--l)}',
  '@keyframes st{from{transform:translateX(-160px)}to{transform:translateX(820px)}}',
  '@media (prefers-reduced-motion:reduce){.fl,.dr,.sw,.ch,.st{animation:none}.fl{transform:translate(0,var(--y0))}.tw{animation:none;opacity:.7}}',
].join('')

/** The opening `<svg>` and `<title>`, then the stylesheet: the font, the animations and any `css` of the caller. */
export const svgOpen = (label: string, title: string, css = ''): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapeXml(label)}"><title>${escapeXml(title)}</title><style>${fontFace()}${ANIMATION}${css}</style>`

const label = (c: Ctx): string => {
  const { card } = c
  const base = `${card.resort.nameEn}: ${card.depthCm} cm snow depth`
  if (c.off) return `${base}, ${card.tempC} °C, off-season.`
  return `${base}, ${card.snow24Cm} cm new snow, ${card.tempC} °C, ${WEATHER_LOOK[card.weather].label}. Score ${card.score}, ${card.label}.`
}

/** A card's picture and its spoken description, without the `<svg>` wrapper, so cards can share one. */
export const drawCard = (card: Card, uid: string): { label: string; body: string } => {
  const c = buildContext(card, uid)
  const defs = `<defs>${skyDefs(c)}${snowClip(c)}<clipPath id="${uid}r"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>`
  const dim = card.stale ? `<rect width="${W}" height="${H}" fill="#0b1226" opacity=".38"/>` : ''
  const layers = [sky, celestial, clouds, ridge, haze, lift, trees, snowpack, precipitation, windStreaks, overlay].map((layer) =>
    layer(c)
  )
  return { label: label(c), body: [defs, `<g clip-path="url(#${uid}r)">`, ...layers, dim, hud(c), '</g>'].join('') }
}

/** One resort's card as a self-contained animated SVG. `uid` keeps element ids unique when several cards share a page. */
export const renderCard = (card: Card, uid = 's'): string => {
  const { label: description, body } = drawCard(card, uid)
  return `${svgOpen(description, `${card.resort.nameEn} snow report`)}${body}</svg>`
}

/** The plain card for the first run, before any report exists. */
export const renderPlaceholder = (): string => {
  const defs = `<defs><linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22386b"/><stop offset="1" stop-color="#f2a982"/></linearGradient><clipPath id="pr"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>`
  const title = `<text font-family="${FONT_FAMILY}" x="${W / 2}" y="${H / 2 + 6}" font-size="22" font-weight="600" text-anchor="middle" fill="#fff">Snow report loading</text>`
  const note = `<text font-family="${FONT_FAMILY}" x="16" y="262.5" font-size="9.5" fill="#fff" opacity=".9">Modelled data · Open-Meteo</text>`
  return [
    svgOpen('Snow report loading.', 'Snow report loading'),
    defs,
    `<g clip-path="url(#pr)"><rect width="${W}" height="${H}" fill="url(#pl)"/>`,
    title,
    note,
    '</g></svg>',
  ].join('')
}
