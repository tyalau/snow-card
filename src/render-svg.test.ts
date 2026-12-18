import { describe, expect, test } from 'vitest'
import { galleryStates } from './gallery-states.ts'
import { renderCard, renderPlaceholder, type Card } from './render-svg.ts'

const BUDGET_BYTES = 100 * 1024
const states = galleryStates()

const cardOf = (id: string): Card => {
  const s = states.find((x) => x.id === id)
  if (!s || s.card === 'placeholder') throw new Error(`No card ${id}`)
  return s.card
}

describe('every gallery state', () => {
  const svgs = states.map((s) => ({ id: s.id, svg: s.card === 'placeholder' ? renderPlaceholder() : renderCard(s.card) }))

  test('fits the size budget', () => {
    for (const { id, svg } of svgs) expect(Buffer.byteLength(svg), id).toBeLessThanOrEqual(BUDGET_BYTES)
  })

  test('is self-contained: no script, no link, no external image', () => {
    for (const { id, svg } of svgs) {
      expect(svg, id).not.toMatch(/<script|<image|<foreignObject|href=|@import|url\(http/i)
      expect(svg.replaceAll('http://www.w3.org/2000/svg', ''), id).not.toMatch(/https?:\/\//)
    }
  })

  test('is a labelled image with a title and its own reduced-motion rule', () => {
    for (const { id, svg } of svgs) {
      expect(svg, id).toMatch(/^<svg [^>]*viewBox="0 0 640 280"[^>]*role="img" aria-label="[^"]+"><title>[^<]+<\/title>/)
      expect(svg, id).toContain('prefers-reduced-motion:reduce')
      expect(svg, id).toContain("font-family:'Varela Round'")
    }
  })

  test('has no duplicate element ids', () => {
    for (const { id, svg } of svgs) {
      const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
      expect(new Set(ids).size, id).toBe(ids.length)
    }
  })
})

describe('renderCard', () => {
  test('is the same for the same card', () => {
    const card = cardOf('time-day-snow')
    expect(renderCard(card)).toBe(renderCard(card))
  })

  test('reads the numbers and the score aloud', () => {
    const svg = renderCard(cardOf('label-great'))
    expect(svg).toMatch(/aria-label="[^"]*cm snow depth[^"]*Score \d+, Great\./)
  })

  test('the winter card shows the score, the rank pill and the depth gauge', () => {
    const svg = renderCard(cardOf('time-day-clear'))
    expect(svg).toContain('/ 100')
    expect(svg).toContain('#2 of 5')
    expect(svg).toContain('text-anchor="end" font-size="10"')
  })

  test('hides the rank pill when only one card is ranked', () => {
    expect(renderCard(cardOf('rank-one-of-one'))).not.toContain(' of 1')
  })

  test('the off-season card has no score, rank pill, gauge, snow row or falling snow', () => {
    const svg = renderCard(cardOf('off-season-day'))
    expect(svg).toContain('off-season')
    expect(svg).not.toMatch(/\/ 100|#\d of|\(24h\)|class="fl"/)
  })

  test('a stale card is dimmed and says how old it is', () => {
    const svg = renderCard(cardOf('stale'))
    expect(svg).toContain('Last updated 3h ago')
    expect(svg).toContain('opacity=".38"')
  })

  test('the chairs stop at night and move by day', () => {
    expect(renderCard(cardOf('time-night-clear'))).toContain('class="hold"')
    expect(renderCard(cardOf('time-day-clear'))).not.toContain('class="hold"')
  })

  test('escapes text from the card', () => {
    const card = { ...cardOf('time-day-clear'), caption: 'Rain & <wind>' }
    const svg = renderCard(card)
    expect(svg).toContain('Rain &amp; &lt;wind&gt;')
  })

  test('different resorts get different ridges', () => {
    const a = renderCard(cardOf('time-day-clear'))
    const b = renderCard(cardOf('time-day-cloudy'))
    expect(a.match(/<path d="M0 280[^"]+"/)?.[0]).not.toBe(b.match(/<path d="M0 280[^"]+"/)?.[0])
  })
})
