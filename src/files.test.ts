import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { CAPTIONS } from './captions.ts'
import { evaluate } from './evaluate.ts'
import { buildFiles } from './files.ts'
import { parseResponse, type Observation } from './openmeteo.ts'
import { RESORTS } from './resorts.ts'
import { escapeXml } from './xml.ts'

const fixture: unknown = JSON.parse(readFileSync(new URL('../fixtures/open-meteo-16.json', import.meta.url), 'utf8'))
const observations = parseResponse(fixture, RESORTS)
const GENERATED_AT = '2026-12-18T13:00:00.000Z'

const manifestOf = (files: ReturnType<typeof buildFiles>): unknown => {
  const file = files.find((f) => f.name === 'snow-report.json')
  return JSON.parse(file?.content ?? 'null')
}

describe('buildFiles, with ranked resorts', () => {
  const files = buildFiles(evaluate(RESORTS, observations), GENERATED_AT, () => 0)

  test('has one SVG per ranked resort, in rank order, and the manifest', () => {
    expect(files.map((f) => f.name)).toEqual([
      'snow-1.svg',
      'snow-2.svg',
      'snow-3.svg',
      'snow-4.svg',
      'snow-5.svg',
      'snow-rotating.svg',
      'snow-report.json',
    ])
  })

  test('the manifest lists exactly the published cards, best first', () => {
    const manifest = manifestOf(files)
    expect(manifest).toMatchObject({ generatedAt: GENERATED_AT })
    expect(manifest).toEqual({
      generatedAt: GENERATED_AT,
      rotating: 'snow-rotating.svg',
      cards: [
        expect.objectContaining({ rank: 1, file: 'snow-1.svg', resortId: 'kiroro', nameEn: 'Kiroro', label: 'Great' }),
        expect.objectContaining({ rank: 2, file: 'snow-2.svg' }),
        expect.objectContaining({ rank: 3, file: 'snow-3.svg' }),
        expect.objectContaining({ rank: 4, file: 'snow-4.svg' }),
        expect.objectContaining({ rank: 5, file: 'snow-5.svg' }),
      ],
    })
  })

  test('each card shows its own resort and its place in the ranking', () => {
    expect(files[0]?.content).toContain('Kiroro')
    expect(files[0]?.content).toContain('#1 of 5')
    expect(files[4]?.content).toContain('#5 of 5')
  })

  test('each caption is a line from the pool the card uses', () => {
    const everyLine: readonly string[] = Object.values(CAPTIONS).flat()
    for (const file of files.filter((f) => f.name.endsWith('.svg'))) {
      expect(everyLine.some((line) => file.content.includes(line))).toBe(true)
    }
  })

  test('is the same for the same data, time and random numbers', () => {
    expect(buildFiles(evaluate(RESORTS, observations), GENERATED_AT, () => 0)).toEqual(files)
  })
})

describe('buildFiles, with no resort at 5 cm', () => {
  const bare: Observation[] = observations.map((o) => ({ ...o, depthCm: 0 }))
  const files = buildFiles(
    evaluate(RESORTS, bare, () => 0),
    GENERATED_AT,
    () => 0
  )

  test('publishes only the simple off-season card and a one-card manifest', () => {
    expect(files.map((f) => f.name)).toEqual(['snow-1.svg', 'snow-rotating.svg', 'snow-report.json'])
    expect(manifestOf(files)).toEqual({
      generatedAt: GENERATED_AT,
      rotating: 'snow-rotating.svg',
      cards: [expect.objectContaining({ rank: 1, file: 'snow-1.svg', resortId: 'niseko', label: 'off', score: 0 })],
    })
  })

  test('the card has no rank pill and uses an off-season caption', () => {
    const svg = files[0]?.content ?? ''
    expect(svg).not.toMatch(/#\d of/)
    expect(svg).toContain(escapeXml(CAPTIONS.offSeason[0]))
  })
})
