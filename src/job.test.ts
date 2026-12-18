import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { describe, expect, test } from 'vitest'
import { runJob } from './job.ts'
import { parseResponse } from './openmeteo.ts'
import { RESORTS } from './resorts.ts'

const fixture: unknown = JSON.parse(readFileSync(new URL('../fixtures/open-meteo-16.json', import.meta.url), 'utf8'))
const observations = parseResponse(fixture, RESORTS)

const tempDir = (): URL => pathToFileURL(`${mkdtempSync(`${tmpdir()}/snow-card-`)}/`)
const namesIn = (dir: URL): string[] => readdirSync(dir).sort()

describe('runJob', () => {
  test('writes the cards and the manifest, and removes files left from an earlier run', async () => {
    const outDir = tempDir()
    writeFileSync(new URL('snow-9.svg', outDir), 'left over')
    const result = await runJob({
      outDir,
      fetchData: () => Promise.resolve(observations),
      now: () => new Date('2026-12-18T13:00:00Z'),
    })
    expect(result.status).toBe('published')
    expect(namesIn(outDir)).toEqual([
      'snow-1.svg',
      'snow-2.svg',
      'snow-3.svg',
      'snow-4.svg',
      'snow-5.svg',
      'snow-report.json',
      'snow-rotating.svg',
    ])
    expect(readFileSync(new URL('snow-report.json', outDir), 'utf8')).toContain('"generatedAt": "2026-12-18T13:00:00.000Z"')
  })

  test('leaves the folder as it was when the data cannot be fetched', async () => {
    const outDir = tempDir()
    mkdirSync(outDir, { recursive: true })
    writeFileSync(new URL('snow-1.svg', outDir), 'last good card')
    const result = await runJob({ outDir, fetchData: () => Promise.reject(new Error('Open-Meteo answered 500')) })
    expect(result).toEqual({ status: 'kept', reason: 'Open-Meteo answered 500' })
    expect(namesIn(outDir)).toEqual(['snow-1.svg'])
    expect(readFileSync(new URL('snow-1.svg', outDir), 'utf8')).toBe('last good card')
  })

  test('reports a failure that is not an Error too', async () => {
    const result = await runJob({ outDir: tempDir(), fetchData: () => Promise.reject('offline') })
    expect(result).toEqual({ status: 'kept', reason: 'offline' })
  })
})
