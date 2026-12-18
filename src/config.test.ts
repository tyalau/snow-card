import { describe, expect, test } from 'vitest'
import { DEFAULT_TOP_N, liftMoving, LIFT_CLOSE, LIFT_OPEN, MAX_TOP_N, parseEnv, TOP_N } from './config.ts'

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
