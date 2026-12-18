import type { Ctx } from './context.ts'

/** A frost vignette in hard cold, a darker tint in rain and a slight slush tint above freezing. */
export const overlay = (c: Ctx): string => {
  const { tempBand } = c.state
  if (tempBand === 'frost') return `<rect width="640" height="280" fill="url(#${c.uid}v)"/>`
  if (c.card.precipitation === 'rain' && !c.off) return `<rect width="640" height="280" fill="#27324a" opacity=".15"/>`
  if (tempBand === 'mild' && !c.off) return `<rect width="640" height="280" fill="#98a2ad" opacity=".14"/>`
  return ''
}
