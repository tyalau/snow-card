import { describe, expect, test } from 'vitest'
import { SLIDE_SECONDS } from './config.ts'
import { rotatingCards } from './gallery-states.ts'
import { renderCard } from './render-svg.ts'
import { FADE_SECONDS, renderRotating, slideStops } from './rotating.ts'

const BUDGET_BYTES = 250 * 1024

const opacityAt = (stops: ReturnType<typeof slideStops>, seconds: number): number => {
  for (let i = 1; i < stops.length; i++) {
    const [t0, o0] = stops[i - 1] ?? [0, 0]
    const [t1, o1] = stops[i] ?? [0, 0]
    if (seconds >= t0 && seconds <= t1) return t1 === t0 ? o1 : o0 + ((o1 - o0) * (seconds - t0)) / (t1 - t0)
  }
  return 0
}

describe('slideStops', () => {
  test.each([2, 3, 5, 8])('with %i cards, the stops run in order from 0 to the end of the loop', (count) => {
    for (let i = 0; i < count; i++) {
      const stops = slideStops(i, count)
      expect(stops[0]?.[0]).toBe(0)
      expect(stops.at(-1)?.[0]).toBe(count * SLIDE_SECONDS)
      expect(stops.map(([t]) => t)).toEqual([...stops.map(([t]) => t)].sort((a, b) => a - b))
    }
  })

  test.each([2, 3, 5, 8])('with %i cards, some card is fully shown at every moment, so the picture never blanks', (count) => {
    const loop = count * SLIDE_SECONDS
    for (let t = 0; t <= loop; t += 0.05) {
      const best = Math.max(...Array.from({ length: count }, (_, i) => opacityAt(slideStops(i, count), t)))
      expect(best, `t=${t.toFixed(2)}`).toBeGreaterThan(0.999)
    }
  })

  test('with 2 or 30 seconds per card, the picture still never blanks', () => {
    for (const seconds of [2, 30]) {
      const loop = 4 * seconds
      for (let t = 0; t <= loop; t += seconds / 40) {
        const best = Math.max(...Array.from({ length: 4 }, (_, i) => opacityAt(slideStops(i, 4, seconds), t)))
        expect(best, `${seconds}s at t=${t.toFixed(2)}`).toBeGreaterThan(0.999)
      }
    }
  })

  test('the first card is shown at the start and again at the end, so the loop restarts cleanly', () => {
    const stops = slideStops(0, 5)
    expect(opacityAt(stops, 0)).toBe(1)
    expect(opacityAt(stops, 5 * SLIDE_SECONDS)).toBe(1)
  })

  test('each card is fully shown for its own turn', () => {
    for (let i = 0; i < 5; i++) {
      const stops = slideStops(i, 5)
      expect(opacityAt(stops, i * SLIDE_SECONDS + SLIDE_SECONDS / 2)).toBe(1)
      expect(opacityAt(stops, i * SLIDE_SECONDS + SLIDE_SECONDS - FADE_SECONDS / 2)).toBeGreaterThan(0)
    }
  })
})

describe('renderRotating', () => {
  const cards = rotatingCards()
  const svg = renderRotating(cards)

  test('fits its size budget', () => {
    expect(Buffer.byteLength(svg)).toBeLessThanOrEqual(BUDGET_BYTES)
  })

  test('holds one group per card, with the first card on top, and one animation each over the whole loop', () => {
    const groups = [...svg.matchAll(/<g class="rs rs(\d)">/g)].map((m) => m[1])
    expect(groups).toEqual(['4', '3', '2', '1', '0'])
    for (let i = 0; i < 5; i++) expect(svg).toContain(`.rs${i}{animation:k${i} 30s linear infinite}`)
  })

  test('embeds the font once and stays self-contained', () => {
    expect(svg.match(/@font-face/g)).toHaveLength(1)
    expect(svg).not.toMatch(/<script|<image|<foreignObject|href=|@import|url\(http/i)
    expect(svg.replaceAll('http://www.w3.org/2000/svg', '')).not.toMatch(/https?:\/\//)
  })

  test('has no duplicate element ids', () => {
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
    expect(new Set(ids).size).toBe(ids.length)
  })

  test('is a labelled image that reads every card aloud, with its numbers and score label', () => {
    const label = svg.match(/role="img" aria-label="([^"]+)"/)?.[1] ?? ''
    expect(label).toContain('rotating through 5 resorts')
    for (const card of cards) {
      expect(label).toContain(`${card.resort.nameEn}: ${card.depthCm} cm snow depth`)
      expect(label).toContain(`Score ${card.score}, ${card.label}.`)
    }
  })

  test('has one progress dot per card, with the dot of the card on show lit', () => {
    expect([...svg.matchAll(/<circle class="dt dt(\d)"/g)].map((m) => m[1])).toEqual(['0', '1', '2', '3', '4'])
    expect(svg).toContain('.dt{opacity:0.25}.dt0{opacity:0.85}')
    for (let i = 0; i < 5; i++) expect(svg).toContain(`.dt${i}{animation:d${i} 30s linear infinite}`)
  })

  test('shows only the first card under reduced motion', () => {
    expect(svg).toContain('.rs{opacity:0}.rs0{opacity:1}')
    expect(svg).toContain('@media (prefers-reduced-motion:reduce){.rs,.dt{animation:none}}')
  })

  test('the loop follows the seconds each card is shown', () => {
    const slow = renderRotating(cards, 10)
    for (let i = 0; i < 5; i++) expect(slow).toContain(`.rs${i}{animation:k${i} 50s linear infinite}`)
  })

  test('one card is drawn as it is, and no cards is an error', () => {
    const [only] = cards
    if (!only) throw new Error('no cards')
    expect(renderRotating([only])).toBe(renderCard(only))
    expect(() => renderRotating([])).toThrow('No cards')
  })
})
