import { describe, expect, test } from 'vitest'
import { liftMoving, LIFT_CLOSE, LIFT_OPEN, TOP_N } from './config.ts'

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

test('TOP_N stays within the pool of about 8 candidates', () => {
  expect(TOP_N).toBeGreaterThanOrEqual(1)
  expect(TOP_N).toBeLessThanOrEqual(8)
})
