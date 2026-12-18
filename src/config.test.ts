import { describe, expect, test } from 'vitest'
import {
  DEFAULT_SLIDE_SECONDS,
  DEFAULT_TOP_N,
  liftMoving,
  LIFT_CLOSE,
  LIFT_OPEN,
  MAX_SLIDE_SECONDS,
  MAX_TOP_N,
  MIN_SLIDE_SECONDS,
  parseEnv,
  TOP_N,
} from './config.ts'

describe('liftMoving', () => {
  test.each([
    [LIFT_OPEN - 1, false],
    [LIFT_OPEN, true],
    [12, true],
    [LIFT_CLOSE - 1, true],
    [LIFT_CLOSE, false],
    [23, false],
  ])('hour %i -> %s', (hour, expected) => {
    expect(liftMoving(hour)).toBe(expected)
  })
})

test('TOP_N stays within the pool of 16 candidates', () => {
  expect(TOP_N).toBeGreaterThanOrEqual(1)
  expect(TOP_N).toBeLessThanOrEqual(16)
})

describe('parseEnv', () => {
  test.each([{}, { TOP_N: undefined }, { TOP_N: '' }, { TOP_N: '   ' }])('uses the default when TOP_N is not set (%j)', (env) => {
    expect(parseEnv(env).TOP_N).toBe(DEFAULT_TOP_N)
  })

  test.each([
    ['1', 1],
    ['3', 3],
    [' 8 ', 8],
    [String(MAX_TOP_N), MAX_TOP_N],
  ])('accepts TOP_N=%j', (raw, expected) => {
    expect(parseEnv({ TOP_N: raw }).TOP_N).toBe(expected)
  })

  test.each(['0', '17', '-2', '2.5', 'five', '5 cards'])('throws for TOP_N=%j and names the variable', (raw) => {
    expect(() => parseEnv({ TOP_N: raw })).toThrow('TOP_N')
  })
})

describe('parseEnv, SLIDE_SECONDS', () => {
  test.each([{}, { SLIDE_SECONDS: undefined }, { SLIDE_SECONDS: '' }, { SLIDE_SECONDS: '  ' }])(
    'uses the default when SLIDE_SECONDS is not set (%j)',
    (env) => {
      expect(parseEnv(env).SLIDE_SECONDS).toBe(DEFAULT_SLIDE_SECONDS)
    }
  )

  test.each([
    [String(MIN_SLIDE_SECONDS), MIN_SLIDE_SECONDS],
    [' 10 ', 10],
    [String(MAX_SLIDE_SECONDS), MAX_SLIDE_SECONDS],
  ])('accepts SLIDE_SECONDS=%j', (raw, expected) => {
    expect(parseEnv({ SLIDE_SECONDS: raw }).SLIDE_SECONDS).toBe(expected)
  })

  test.each(['1', '31', '0', '-6', '4.5', 'six'])('throws for SLIDE_SECONDS=%j and names the variable', (raw) => {
    expect(() => parseEnv({ SLIDE_SECONDS: raw })).toThrow('SLIDE_SECONDS')
  })
})
