import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { evaluate } from './evaluate.ts'
import { parseResponse, type Observation } from './openmeteo.ts'
import { RESORTS } from './resorts.ts'
import { formatTable } from './table.ts'

const fixture: unknown = JSON.parse(readFileSync(new URL('../fixtures/open-meteo-16.json', import.meta.url), 'utf8'))
const observations = parseResponse(fixture, RESORTS)

describe('formatTable', () => {
  const lines = formatTable(evaluate(RESORTS, observations)).split('\n')

  test('starts with the data time', () => {
    expect(lines[0]).toBe('Data time: 2026-12-18T21:30 JST')
  })

  test('lists the ranked resorts first, numbered in order', () => {
    const ranked = lines.filter((line) => /^#\d/.test(line))
    expect(ranked.map((line) => line.split(/\s{2,}/)[0])).toEqual(['#1', '#2', '#3', '#4', '#5'])
    expect(ranked[0]).toContain('Kiroro')
    expect(ranked[0]).toContain('Great')
  })

  test('puts the other resorts under the heading, each once, with no rank', () => {
    const heading = lines.indexOf('Under 5 cm or outside the top list:')
    expect(heading).toBeGreaterThan(0)
    const rest = lines.slice(heading + 1)
    expect(rest).toHaveLength(11)
    expect(rest.some((line) => line.includes('Kiroro'))).toBe(false)
    expect(rest.find((line) => line.includes('Nozawa Onsen'))).toMatch(/\s-\s+off\b/)
  })

  test('names the resort of the off-season card', () => {
    const bare: Observation[] = observations.map((o) => ({ ...o, depthCm: 0 }))
    const table = formatTable(evaluate(RESORTS, bare, () => 0))
    expect(table).toContain('Off-season card: Niseko Grand Hirafu')
    expect(table).not.toMatch(/^#\d/m)
  })
})
