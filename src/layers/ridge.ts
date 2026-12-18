import { FAR, H, mix, ROCK, W, type Ctx } from './context.ts'

const BACK = { n: 7, top: 48, bottom: 125 }
const NEAR = { n: 10, top: 105, bottom: 165 }

/** The corner heights of a ridge, evenly spaced across the card, each between `top` and `bottom`. */
const ridgePoints = (r: () => number, n: number, top: number, bottom: number): number[] =>
  Array.from({ length: n + 1 }, () => Math.round(top + (bottom - top) * r()))

const pathOf = (ys: readonly number[]): string =>
  `M0 ${H}${ys.map((y, i) => ` L${Math.round((i * W) / (ys.length - 1))} ${y}`).join('')} L${W} ${H} Z`

/** The height of the back ridge's crest at `x`, so the sun can sit on it. */
export const backCrest = (c: Ctx): ((x: number) => number) => {
  const ys = ridgePoints(c.rand('ridge'), BACK.n, BACK.top, BACK.bottom)
  return (x) => {
    const at = (x / W) * BACK.n
    const i = Math.min(BACK.n - 1, Math.floor(at))
    const a = ys[i] ?? BACK.bottom
    const b = ys[i + 1] ?? BACK.bottom
    return a + (b - a) * (at - i)
  }
}

/** Two ridges whose shape comes from the resort id, with snow up to the snow line. The nearer ridge's snow is shaded toward the rock. */
export const ridge = (c: Ctx): string => {
  const { timeOfDay } = c.state
  const far = mix(FAR[timeOfDay], c.skyBottom, c.cloudFraction * 0.35)
  const rock = mix(ROCK[timeOfDay], c.skyBottom, c.cloudFraction * 0.25)
  const r = c.rand('ridge')
  const back = pathOf(ridgePoints(r, BACK.n, BACK.top, BACK.bottom))
  const near = pathOf(ridgePoints(r, NEAR.n, NEAR.top, NEAR.bottom))
  const shade = timeOfDay === 'golden' ? 0.4 : timeOfDay === 'day' ? 0.2 : 0
  const nearSnow = mix(c.snowColor, ROCK[timeOfDay], shade)
  const clip = `clip-path="url(#${c.uid}c)"`
  return [
    `<path d="${back}" fill="${far}"/>`,
    c.off ? '' : `<path d="${back}" fill="${c.snowColor}" opacity=".95" ${clip}/>`,
    `<path d="${near}" fill="${rock}"/>`,
    c.off ? '' : `<path d="${near}" fill="${nearSnow}" opacity=".95" ${clip}/>`,
  ].join('')
}

/** The clip that keeps snow above a wavy snow line, so the edge follows the slopes instead of cutting straight across. It rises with depth. */
export const snowClip = (c: Ctx): string => {
  const r = c.rand('snowline')
  const p1 = r() * 6.28
  const p2 = r() * 6.28
  let edge = ''
  for (let x = W; x >= 0; x -= 16)
    edge += ` L${x} ${(c.snowLine + 18 * Math.sin(x / 61 + p1) + 9 * Math.sin(x / 23 + p2) + (r() - 0.5) * 8).toFixed(1)}`
  return `<clipPath id="${c.uid}c"><path d="M0 0 H${W}${edge} Z"/></clipPath>`
}
