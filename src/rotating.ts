import { SLIDE_SECONDS } from './config.ts'
import { drawCard, renderCard, svgOpen, type Card } from './render-svg.ts'

/** How long the fade from one card to the next takes, in seconds. */
export const FADE_SECONDS = 0.6

/** The file the profile README shows. */
export const ROTATING_FILE = 'snow-rotating.svg'

type Stop = readonly [seconds: number, opacity: number]

const JUMP = 0.01

const DOT_DIM = 0.25
const DOT_LIT = 0.85
const DOT_GAP = 12
const DOTS_CENTER_X = 320
const DOTS_Y = 265

/**
 * The opacity of card `index` of `count` over one loop, as keyframe stops in seconds.
 * Card 0 is drawn on top, so each card fades out to reveal the next one, which is already fully shown underneath.
 * Card 0 fades back in over the last card at the end of the loop, and the last card drops out once card 0 is opaque.
 */
export const slideStops = (index: number, count: number, slideSeconds: number = SLIDE_SECONDS): Stop[] => {
  const loop = count * slideSeconds
  const hidden = (index + 1) * slideSeconds
  if (index === 0) {
    return [
      [0, 1],
      [slideSeconds - FADE_SECONDS, 1],
      [slideSeconds, 0],
      [loop - FADE_SECONDS, 0],
      [loop, 1],
    ]
  }
  const shown = index * slideSeconds - FADE_SECONDS
  if (index === count - 1)
    return [
      [0, 0],
      [shown - JUMP, 0],
      [shown, 1],
      [loop, 1],
    ]
  return [
    [0, 0],
    [shown - JUMP, 0],
    [shown, 1],
    [hidden - FADE_SECONDS, 1],
    [hidden, 0],
    [loop, 0],
  ]
}

const percent = (seconds: number, loop: number): string => `${((seconds / loop) * 100).toFixed(3)}%`

const css = (count: number, slideSeconds: number): string => {
  const loop = count * slideSeconds
  const rules = Array.from({ length: count }, (_, i) => {
    const frames = slideStops(i, count, slideSeconds)
      .map(([seconds, opacity]) => `${percent(seconds, loop)}{opacity:${opacity}}`)
      .join('')
    return `.rs${i}{animation:k${i} ${loop}s linear infinite}@keyframes k${i}{${frames}}`
  })
  const dots = Array.from({ length: count }, (_, i) => {
    const frames = slideStops(i, count, slideSeconds)
      .map(([seconds, opacity]) => `${percent(seconds, loop)}{opacity:${(DOT_DIM + (DOT_LIT - DOT_DIM) * opacity).toFixed(2)}}`)
      .join('')
    return `.dt${i}{animation:d${i} ${loop}s linear infinite}@keyframes d${i}{${frames}}`
  })
  return `.rs{opacity:0}.rs0{opacity:1}.dt{opacity:${DOT_DIM}}.dt0{opacity:${DOT_LIT}}${rules.join('')}${dots.join('')}@media (prefers-reduced-motion:reduce){.rs,.dt{animation:none}}`
}

/** One small dot per card at the bottom, with the dot of the card on show lit, so the image reads as a slideshow. */
const progressDots = (count: number): string => {
  const left = DOTS_CENTER_X - ((count - 1) * DOT_GAP) / 2
  const dots = Array.from(
    { length: count },
    (_, i) => `<circle class="dt dt${i}" cx="${left + i * DOT_GAP}" cy="${DOTS_Y}" r="3" fill="#14213d"/>`
  )
  return `<g aria-hidden="true">${dots.join('')}</g>`
}

/**
 * All the cards in one SVG that shows them one after another and starts again from the first card on every load.
 * Each card is shown for `slideSeconds` (the `SLIDE_SECONDS` setting by default). One card is drawn as it is, with no rotation.
 */
export const renderRotating = (cards: readonly Card[], slideSeconds: number = SLIDE_SECONDS): string => {
  const [first] = cards
  if (!first) throw new Error('No cards to rotate')
  if (cards.length === 1) return renderCard(first)
  const drawn = cards.map((card, i) => drawCard(card, `r${i}`))
  const label = `Snow report, rotating through ${cards.length} resorts. ${drawn.map((d) => d.label).join(' ')}`
  // The first card goes last, so it is on top.
  const slides = drawn.map(({ body }, i) => `<g class="rs rs${i}">${body}</g>`).reverse()
  return `${svgOpen(label, 'Snow report', css(cards.length, slideSeconds))}${slides.join('')}${progressDots(cards.length)}</svg>`
}
