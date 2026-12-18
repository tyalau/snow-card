import { describe, expect, test } from 'vitest'
import {
  deriveSceneState,
  depthTierOf,
  freshTierOf,
  tempBandOf,
  timeOfDayAt,
  windTierOf,
  type SceneInput,
} from './scene-state.ts'

const input = (overrides: Partial<SceneInput> = {}): SceneInput => ({
  time: '2026-12-18T12:00',
  sunrise: '2026-12-18T07:00',
  sunset: '2026-12-18T16:10',
  depthCm: 60,
  snow24Cm: 0,
  tempC: -5,
  windMs: 3,
  offSeason: false,
  ...overrides,
})

const at = (time: string) => deriveSceneState(input({ time: `2026-12-18T${time}` })).timeOfDay

describe('timeOfDay', () => {
  test('dawn runs from 45 minutes before sunrise to 60 minutes after', () => {
    expect(at('06:14')).toBe('night')
    expect(at('06:15')).toBe('dawn')
    expect(at('07:59')).toBe('dawn')
    expect(at('08:00')).toBe('day')
  })

  test('golden hour runs from 90 minutes before sunset to 30 minutes after', () => {
    expect(at('14:39')).toBe('day')
    expect(at('14:40')).toBe('golden')
    expect(at('16:39')).toBe('golden')
    expect(at('16:40')).toBe('night')
  })

  test('is night after midnight', () => {
    expect(timeOfDayAt(105, 420, 970)).toBe('night')
  })
})

describe('tiers', () => {
  test('depth tiers change at 5, 30, 80 and above 150 cm', () => {
    expect([4, 5, 29, 30, 79, 80, 150, 151].map(depthTierOf)).toEqual([
      'none',
      'thin',
      'thin',
      'base',
      'base',
      'deep',
      'deep',
      'buried',
    ])
  })

  test('fresh tiers change at 5 and 15 cm', () => {
    expect([4, 5, 14, 15].map(freshTierOf)).toEqual(['none', 'some', 'some', 'fresh'])
  })

  test('temperature bands: frost at -10 or below, mild above 1', () => {
    expect([-11, -10, -9, 1, 2].map(tempBandOf)).toEqual(['frost', 'frost', 'cold', 'cold', 'mild'])
  })

  test('wind tiers change at 5, 10 and 15 m/s', () => {
    expect([4, 5, 9, 10, 14, 15].map(windTierOf)).toEqual(['calm', 'breezy', 'breezy', 'strong', 'strong', 'high'])
  })
})

describe('liftMoving', () => {
  const moving = (time: string, offSeason = false) =>
    deriveSceneState(input({ time: `2026-12-18T${time}`, offSeason })).liftMoving

  test('runs from 07:00 up to, not including, 17:00', () => {
    expect([moving('06:59'), moving('07:00'), moving('16:59'), moving('17:00')]).toEqual([false, true, true, false])
  })

  test('is stopped on the off-season card at any hour', () => {
    expect(moving('12:00', true)).toBe(false)
  })
})

describe('dayFraction', () => {
  test('is 0 at sunrise, 1 at sunset and held at the ends', () => {
    const fraction = (time: string) => deriveSceneState(input({ time: `2026-12-18T${time}` })).dayFraction
    expect([fraction('03:00'), fraction('07:00'), fraction('16:10'), fraction('23:00')]).toEqual([0, 0, 1, 1])
    expect(fraction('11:35')).toBeCloseTo(0.5)
  })
})
