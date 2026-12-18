import { GROUND, H, mix, ROCK, W, type Ctx } from './context.ts'

/** The snow (or bare ground) in front, with patches of ground showing through when it is thin and sparkles when fresh snow fell. */
export const snowpack = (c: Ctx): string => {
  const { timeOfDay, depthTier, freshTier } = c.state
  let path = `M0 ${H}`
  for (let x = 0; x <= W; x += 16) path += ` L${x} ${(c.surface(x) - c.raise).toFixed(1)}`
  path += ` L${W} ${H} Z`
  let out = `<path d="${path}" fill="${c.off ? GROUND[timeOfDay] : c.snowColor}"/>`
  if (depthTier === 'thin') {
    const r = c.rand('patch')
    const n = Math.round(((30 - c.card.depthCm) / 25) * 14)
    const rock = mix(ROCK[timeOfDay], GROUND[timeOfDay], 0.4)
    for (let i = 0; i < n; i++) {
      const x = r() * W
      const y = c.surface(x) - c.raise + 3 + r() * 22
      const w = 5 + r() * 12
      const h = 3 + r() * 5
      // A rock or tussock poking out of the snow: a low hump with a flat base.
      out += `<path d="M${(x - w).toFixed(0)} ${y.toFixed(0)}Q${(x - w * 0.5).toFixed(0)} ${(y - h * 1.3).toFixed(0)} ${(x - w * 0.1).toFixed(0)} ${(y - h).toFixed(0)}Q${(x + w * 0.5).toFixed(0)} ${(y - h * 1.2).toFixed(0)} ${(x + w).toFixed(0)} ${y.toFixed(0)}Z" fill="${rock}"/>`
    }
  }
  if (freshTier !== 'none' && !c.off) {
    const r = c.rand('sparkle')
    const n = Math.min(28, Math.round(c.card.snow24Cm))
    const fill = timeOfDay === 'night' ? '#fff' : '#58a6ff'
    for (let i = 0; i < n; i++) {
      const x = r() * W
      const y = c.surface(x) - c.raise + 5 + r() * 45
      out += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${(0.6 + r() * 0.6).toFixed(2)})"><path class="tw" style="--d:${(1.2 + r() * 2).toFixed(1)}s;--l:-${(r() * 3).toFixed(1)}s" d="M0-4L1-1 4 0 1 1 0 4-1 1-4 0-1-1Z" fill="${fill}"/></g>`
    }
  }
  return out
}
