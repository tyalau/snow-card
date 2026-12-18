import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { CAPTIONS, captionFor, pickCaption, poolFor, type Pool } from './captions.ts'

type PoolInput = Parameters<typeof poolFor>[0]
const card = (overrides: Partial<PoolInput> = {}): PoolInput => ({
  label: 'Good',
  precipitation: 'none',
  windMs: 3,
  snow24Cm: 0,
  ...overrides,
})

describe('the library', () => {
  const all = Object.entries(CAPTIONS).flatMap(([pool, lines]) => lines.map((line) => ({ pool, line })))

  test('every line is at most 60 characters and has no number', () => {
    for (const { line } of all) {
      expect(line.length).toBeLessThanOrEqual(60)
      expect(line).not.toMatch(/\d/)
    }
  })

  test('no line claims snow quality or lift status, except the off-season pool on lifts', () => {
    for (const { pool, line } of all) {
      expect(line).not.toMatch(/powder|\bopen\b|\bclosed\b|dry snow|deep snow|\bperfect\b/i)
      if (pool !== 'offSeason') expect(line).not.toMatch(/\blifts?\b/i)
    }
  })

  test('matches the lists in docs/card-spec.md section 8', () => {
    const spec = readFileSync(new URL('../docs/card-spec.md', import.meta.url), 'utf8')
    const section = spec.slice(spec.indexOf('## 8. Captions'), spec.indexOf('## 9.'))
    const headings: Record<string, Pool> = {
      Great: 'great',
      Good: 'good',
      Marginal: 'marginal',
      'Skip it': 'skip',
      Rain: 'rain',
      'High wind': 'highWind',
      'Fresh snow': 'freshSnow',
      'Off-season': 'offSeason',
    }
    const fromSpec: Partial<Record<Pool, string[]>> = {}
    let current: Pool | undefined
    for (const line of section.split('\n')) {
      const heading = /^### ([^(]+?)\s*(\(|$)/.exec(line)
      if (heading?.[1]) current = headings[heading[1]]
      const bullet = /^- "(.+)"$/.exec(line)
      if (bullet?.[1] && current) (fromSpec[current] ??= []).push(bullet[1])
    }
    expect(fromSpec).toEqual(CAPTIONS)
  })
})

describe('poolFor', () => {
  test('the off-season card uses the off-season pool, before anything else', () => {
    expect(poolFor(card({ label: 'off', precipitation: 'rain', windMs: 20, snow24Cm: 30 }))).toBe('offSeason')
  })

  test('rain beats high wind, which beats fresh snow, which beats the score label', () => {
    expect(poolFor(card({ precipitation: 'rain', windMs: 20, snow24Cm: 30 }))).toBe('rain')
    expect(poolFor(card({ windMs: 15, snow24Cm: 30 }))).toBe('highWind')
    expect(poolFor(card({ snow24Cm: 15 }))).toBe('freshSnow')
  })

  test('otherwise the pool follows the score label', () => {
    const pools = (['Great', 'Good', 'Marginal', 'Skip it'] as const).map((label) => poolFor(card({ label })))
    expect(pools).toEqual(['great', 'good', 'marginal', 'skip'])
  })

  test('wind of 14 m/s and 14 cm of snow do not trigger an override', () => {
    expect(poolFor(card({ windMs: 14, snow24Cm: 14 }))).toBe('good')
  })
})

describe('pickCaption', () => {
  test('picks any line of the pool, including the last one', () => {
    const lines = CAPTIONS.offSeason
    expect(pickCaption('offSeason', () => 0)).toBe(lines[0])
    expect(pickCaption('offSeason', () => 0.999)).toBe(lines[3])
  })

  test('captionFor picks from the pool the card uses', () => {
    expect(CAPTIONS.rain).toContain(captionFor(card({ precipitation: 'rain' })))
  })
})
