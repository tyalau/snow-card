import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { buildUrl, fetchObservations, parseResponse } from './openmeteo.ts'
import { RESORTS } from './resorts.ts'

const fixture: unknown = JSON.parse(readFileSync(new URL('../fixtures/open-meteo-16.json', import.meta.url), 'utf8'))

const [one] = RESORTS
if (!one) throw new Error('RESORTS is empty')

/** A location with 48 hourly values (a day of history, then the current day), the current hour at index 25. */
const location = (overrides: { depth?: unknown; snowfall?: unknown; current?: Record<string, unknown> } = {}) => {
  const time = Array.from(
    { length: 48 },
    (_, i) => `${i < 24 ? '2026-12-15' : '2026-12-16'}T${String(i % 24).padStart(2, '0')}:00`
  )
  return {
    latitude: one.lat,
    longitude: one.lon,
    elevation: one.elevationM,
    current: {
      time: '2026-12-16T01:15',
      temperature_2m: -7.6,
      wind_speed_10m: 3.4,
      weather_code: 73,
      cloud_cover: 80,
      ...overrides.current,
    },
    hourly: {
      time,
      snow_depth: overrides.depth ?? time.map(() => 0.456),
      snowfall: overrides.snowfall ?? time.map(() => 0),
    },
    daily: {
      time: ['2026-12-15', '2026-12-16'],
      sunrise: ['2026-12-15T07:00', '2026-12-16T07:01'],
      sunset: ['2026-12-15T16:03', '2026-12-16T16:04'],
    },
  }
}

describe('buildUrl', () => {
  const url = new URL(buildUrl(RESORTS))

  test('asks for every resort in one request, with commas kept as they are', () => {
    expect(buildUrl(RESORTS)).toContain('latitude=42.8625,42.744,')
    expect(url.searchParams.get('latitude')?.split(',')).toHaveLength(16)
    expect(url.searchParams.get('longitude')?.split(',')).toHaveLength(16)
    expect(url.searchParams.get('elevation')?.split(',')).toHaveLength(16)
  })

  test('uses Japan time, m/s, and a day of history', () => {
    expect(url.searchParams.get('timezone')).toBe('Asia/Tokyo')
    expect(url.searchParams.get('wind_speed_unit')).toBe('ms')
    expect(url.searchParams.get('past_days')).toBe('1')
    expect(url.searchParams.get('forecast_days')).toBe('1')
  })
})

describe('parseResponse', () => {
  test('reads the saved response of all 16 resorts, in resort order', () => {
    const observations = parseResponse(fixture, RESORTS)
    expect(observations.map((o) => o.resortId)).toEqual(RESORTS.map((r) => r.id))
    expect(observations[2]).toEqual({
      resortId: 'kiroro',
      time: '2026-12-18T21:30',
      depthCm: 70,
      snow24Cm: 10,
      tempC: -10,
      windMs: 7,
      weatherCode: 85,
      cloudPct: 90,
      sunrise: '2026-12-18T07:02',
      sunset: '2026-12-18T16:02',
    })
  })

  test('gives whole numbers for every value the card shows and the score uses', () => {
    for (const o of parseResponse(fixture, RESORTS)) {
      for (const value of [o.depthCm, o.snow24Cm, o.tempC, o.windMs, o.weatherCode, o.cloudPct]) {
        expect(Number.isInteger(value)).toBe(true)
      }
    }
  })

  test('rounds to whole numbers and converts metres to centimetres', () => {
    const [obs] = parseResponse([location()], [one])
    expect(obs).toMatchObject({ depthCm: 46, tempC: -8, windMs: 3 })
  })

  test('sums the 24 hours up to and including the current hour', () => {
    const snowfall = Array.from({ length: 48 }, (_, i) => (i === 1 ? 9 : i === 2 ? 1 : i === 25 ? 2 : i === 26 ? 5 : 0))
    // The hour at index 25 is the current one: indexes 2 to 25 count, 0 to 1 and 26 on do not.
    expect(parseResponse([location({ snowfall })], [one])[0]?.snow24Cm).toBe(3)
  })

  test('never gives a negative zero', () => {
    const [obs] = parseResponse([location({ current: { temperature_2m: -0.3 } })], [one])
    expect(Object.is(obs?.tempC, 0)).toBe(true)
  })

  test('treats a missing snow value as no snow', () => {
    const empty = Array.from({ length: 48 }, () => null)
    expect(parseResponse([location({ depth: empty, snowfall: empty })], [one])[0]).toMatchObject({ depthCm: 0, snow24Cm: 0 })
  })

  test('accepts the single object Open-Meteo returns for one location', () => {
    expect(parseResponse(location(), [one])).toHaveLength(1)
  })

  test('throws when the number of locations is wrong', () => {
    expect(() => parseResponse([location()], RESORTS)).toThrow('expected 16 locations, got 1')
  })

  test('throws on an error response and names the reason', () => {
    expect(() => parseResponse({ error: true, reason: 'Too many requests' }, [one])).toThrow('Too many requests')
  })

  test('throws when a value is missing or the wrong type, and names the field', () => {
    expect(() => parseResponse([location({ current: { temperature_2m: 'cold' } })], [one])).toThrow('current.temperature_2m')
    expect(() => parseResponse([{ ...location(), daily: {} }], [one])).toThrow('daily.time')
    expect(() => parseResponse(['nope'], [one])).toThrow('niseko has bad data')
    expect(() => parseResponse('nope', [one])).toThrow('niseko has bad data')
  })

  test('throws when the day has no sunrise or sunset', () => {
    expect(() =>
      parseResponse(
        [{ ...location(), daily: { time: ['2026-12-15'], sunrise: ['2026-12-15T07:00'], sunset: ['2026-12-15T16:03'] } }],
        [one]
      )
    ).toThrow('no sunrise or sunset for 2026-12-16')
  })

  test('throws when there is less than a day of history', () => {
    expect(() => parseResponse([location({ current: { time: '2026-12-15T05:00' } })], [one])).toThrow('under 24 hours')
  })
})

describe('fetchObservations', () => {
  test('requests the URL for the resorts and parses the body', async () => {
    const requested: string[] = []
    const fakeFetch: typeof fetch = (input) => {
      requested.push(String(input))
      return Promise.resolve(Response.json(fixture))
    }
    const observations = await fetchObservations(RESORTS, fakeFetch)
    expect(requested).toEqual([buildUrl(RESORTS)])
    expect(observations).toHaveLength(16)
  })

  test('throws on an HTTP error', async () => {
    const fakeFetch: typeof fetch = () => Promise.resolve(new Response('slow down', { status: 429 }))
    await expect(fetchObservations(RESORTS, fakeFetch)).rejects.toThrow('HTTP 429')
  })
})
