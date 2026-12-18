import { describe, expect, test } from 'vitest'
import { chipsFor, labelFor, scoreResort, type ScoreInput } from './score.ts'

const best: ScoreInput = { depthCm: 120, snow24Cm: 25, tempC: -5, windMs: 0, weather: 'clear' }

describe('scoreResort', () => {
  test('the best conditions score 100', () => {
    expect(scoreResort(best)).toEqual({ score: 100, label: 'Great' })
  })

  test('under 5 cm of snow is off-season, whatever else is true', () => {
    expect(scoreResort({ ...best, depthCm: 4 })).toEqual({ score: 0, label: 'off' })
    expect(scoreResort({ ...best, depthCm: 5 }).label).not.toBe('off')
  })

  test('a thin base in fog with nothing new is Skip it', () => {
    expect(scoreResort({ depthCm: 5, snow24Cm: 0, tempC: 5, windMs: 0, weather: 'fog' })).toEqual({ score: 11, label: 'Skip it' })
  })

  test('depth stops adding points at 120 cm', () => {
    expect(scoreResort({ ...best, depthCm: 300 }).score).toBe(100)
  })

  test('wind costs nothing up to 8 m/s and the full 15 points from 20 m/s', () => {
    expect(scoreResort({ ...best, windMs: 8 }).score).toBe(100)
    expect(scoreResort({ ...best, windMs: 20 }).score).toBe(83)
    expect(scoreResort({ ...best, windMs: 40 }).score).toBe(83)
  })

  test('rain takes 10 points off', () => {
    const wet = { ...best, tempC: 5 }
    expect(scoreResort({ ...wet, weather: 'cloudy' }).score).toBe(79)
    expect(scoreResort({ ...wet, weather: 'rain' }).score).toBe(61)
  })

  test('a thunderstorm gets the rain penalty above 1 °C only', () => {
    const storm = { ...best, weather: 'storm' } as const
    expect(scoreResort({ ...storm, tempC: 1 }).score).toBe(77)
    expect(scoreResort({ ...storm, tempC: 2 }).score).toBe(66)
  })

  test.each([
    [-20, 92],
    [-15, 92],
    [-14, 100],
    [-3, 100],
    [-2, 94],
    [0, 94],
    [1, 88],
    [2, 88],
    [3, 83],
  ])('at %i °C the best conditions score %i', (tempC, expected) => {
    expect(scoreResort({ ...best, tempC }).score).toBe(expected)
  })
})

describe('labelFor', () => {
  test.each([
    [100, 'Great'],
    [65, 'Great'],
    [64, 'Good'],
    [45, 'Good'],
    [44, 'Marginal'],
    [28, 'Marginal'],
    [27, 'Skip it'],
    [0, 'Skip it'],
  ] as const)('score %i is %s', (score, expected) => {
    expect(labelFor(score)).toBe(expected)
  })
})

describe('chipsFor', () => {
  test('Fresh snow from 15 cm in 24 hours', () => {
    expect(chipsFor({ snow24Cm: 14, tempC: 0, windMs: 0 })).toEqual([])
    expect(chipsFor({ snow24Cm: 15, tempC: 0, windMs: 0 })).toEqual(['Fresh snow'])
  })

  test('Cold and calm at -5 °C or below with wind under 10 m/s', () => {
    expect(chipsFor({ snow24Cm: 0, tempC: -5, windMs: 9 })).toEqual(['Cold and calm'])
    expect(chipsFor({ snow24Cm: 0, tempC: -4, windMs: 0 })).toEqual([])
    expect(chipsFor({ snow24Cm: 0, tempC: -5, windMs: 10 })).toEqual([])
  })

  test('both chips can show together', () => {
    expect(chipsFor({ snow24Cm: 20, tempC: -8, windMs: 2 })).toEqual(['Fresh snow', 'Cold and calm'])
  })
})
