import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { evaluate } from './evaluate.ts'
import { parseResponse, type Observation } from './openmeteo.ts'
import { RESORTS } from './resorts.ts'
import { scoreResort } from './score.ts'

const fixture: unknown = JSON.parse(readFileSync(new URL('../fixtures/open-meteo-16.json', import.meta.url), 'utf8'))
const observations = parseResponse(fixture, RESORTS)

describe('evaluate', () => {
  test('ranks the saved 16-resort response: the five best, deepest and best-scoring first', () => {
    const result = evaluate(RESORTS, observations)
    expect(result.kind).toBe('ranked')
    if (result.kind !== 'ranked') return
    expect(result.cards.map((c) => `${c.resortId}:${c.score}`)).toEqual([
      'kiroro:70',
      'niseko:60',
      'zao:59',
      'appi:55',
      'furano:53',
    ])
    expect(result.all).toHaveLength(16)
  })

  test('scores the same whole numbers the card shows', () => {
    for (const c of evaluate(RESORTS, observations).all) {
      if (c.label === 'off') continue
      const { depthCm, snow24Cm, tempC, windMs, weather } = c
      expect(scoreResort({ depthCm, snow24Cm, tempC, windMs, weather })).toEqual({ score: c.score, label: c.label })
    }
  })

  test('marks the resorts under 5 cm as off', () => {
    const result = evaluate(RESORTS, observations)
    const nozawa = result.all.find((c) => c.resortId === 'nozawa')
    expect(nozawa).toMatchObject({ depthCm: 0, label: 'off', score: 0 })
  })

  test('derives the weather, the precipitation layer and the chips', () => {
    const niseko = evaluate(RESORTS, observations).all[0]
    expect(niseko).toMatchObject({ weather: 'light', precipitation: 'light', chips: ['Cold and calm'] })
  })

  test('with no resort at 5 cm, picks one of the 16 for the off-season card', () => {
    const bare: Observation[] = observations.map((o) => ({ ...o, depthCm: 0 }))
    const first = evaluate(RESORTS, bare, () => 0)
    const last = evaluate(RESORTS, bare, () => 0.99)
    expect(first.kind === 'off-season' && first.card.resortId).toBe('niseko')
    expect(last.kind === 'off-season' && last.card.resortId).toBe('marunuma')
  })

  test('throws when there are fewer observations than resorts', () => {
    expect(() => evaluate(RESORTS, observations.slice(0, 3))).toThrow('No observation for')
  })
})
