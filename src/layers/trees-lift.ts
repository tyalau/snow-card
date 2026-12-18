import { clamp, TREE, W, type Ctx } from './context.ts'

const A: readonly [number, number] = [330, 190]
const B: readonly [number, number] = [572, 140]
const STEEL = '#1d2640'

/** The lift line: towers, cable and three chairs that move only while `liftMoving` is true. Night towers carry small lights. */
export const lift = (c: Ctx): string => {
  const night = c.state.timeOfDay === 'night'
  let out = ''
  for (const t of [0, 0.5, 1]) {
    const x = A[0] + (B[0] - A[0]) * t
    const y = A[1] + (B[1] - A[1]) * t
    out += `<line x1="${x}" y1="${y}" x2="${x}" y2="${c.surface(x) + 6}" stroke="${STEEL}" stroke-width="2.5"/>`
    if (night) out += `<circle cx="${x}" cy="${y}" r="2.4" fill="#ffd98a"/>`
  }
  out += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${STEEL}" stroke-width="1.2"/>`
  for (const delay of [0, -8, -16]) {
    out += `<g class="ch" style="--cx:${B[0] - A[0]}px;--cy:${B[1] - A[1]}px;--l:${delay}s"><line x1="${A[0]}" y1="${A[1]}" x2="${A[0]}" y2="${A[1] + 8}" stroke="${STEEL}"/><rect x="${A[0] - 4}" y="${A[1] + 8}" width="8" height="5" rx="1" fill="#f2674f"/></g>`
  }
  return `<g class="${c.state.liftMoving ? '' : 'hold'}">${out}</g>`
}

/** Trees that sway more in wind and carry a snow cap once there is a base. */
export const trees = (c: Ctx): string => {
  const { timeOfDay, depthTier } = c.state
  const r = c.rand('trees')
  const sway = clamp(c.card.windMs * 0.25, 0.4, 5).toFixed(1)
  const capped = depthTier !== 'none' && depthTier !== 'thin'
  let out = ''
  for (let i = 0; i < 36; i++) {
    const x = Math.round(r() * W)
    const y = c.surface(x) + 6
    const h = 24 + r() * 18
    const tw = h * 0.5
    const d = (2.4 + r() * 2).toFixed(1)
    const fill = TREE[timeOfDay]
    const cap = capped
      ? `<polygon fill="${c.snowColor}" opacity=".9" points="${x},${y - h} ${x - tw * 0.3},${y - h * 0.72} ${x + tw * 0.3},${y - h * 0.72}"/>`
      : ''
    out += [
      `<g class="sw" style="--a:${sway}deg;--d:${d}s">`,
      `<polygon fill="${fill}" points="${x},${y - h} ${x - tw * 0.5},${y - h * 0.55} ${x + tw * 0.5},${y - h * 0.55}"/>`,
      `<polygon fill="${fill}" points="${x},${y - h * 0.7} ${x - tw * 0.75},${y - h * 0.25} ${x + tw * 0.75},${y - h * 0.25}"/>`,
      `<polygon fill="${fill}" points="${x},${y - h * 0.45} ${x - tw},${y} ${x + tw},${y}"/>`,
      cap,
      '</g>',
    ].join('')
  }
  return out
}
