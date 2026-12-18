import { describe, expect, test } from 'vitest'
import { offSeasonPick, rankResorts } from './rank.ts'

const item = (resortId: string, depthCm: number, score: number) => ({ resortId, depthCm, score })
const ids = (items: readonly { resortId: string }[]) => items.map((i) => i.resortId)

describe('rankResorts', () => {
  test('sorts by score, best first', () => {
    expect(ids(rankResorts([item('a', 50, 40), item('b', 50, 70), item('c', 50, 55)], 5))).toEqual(['b', 'c', 'a'])
  })

  test('leaves out resorts under 5 cm, even with a high score', () => {
    expect(ids(rankResorts([item('a', 4, 99), item('b', 5, 10)], 5))).toEqual(['b'])
  })

  test('a tie goes to the deeper base', () => {
    expect(ids(rankResorts([item('a', 30, 50), item('b', 60, 50)], 5))).toEqual(['b', 'a'])
  })

  test('a tie on score and depth goes to the position in the list', () => {
    expect(ids(rankResorts([item('a', 30, 50), item('b', 30, 50), item('c', 30, 50)], 5))).toEqual(['a', 'b', 'c'])
  })

  test('keeps at most topN', () => {
    const items = ['a', 'b', 'c', 'd'].map((id, i) => item(id, 50, 80 - i))
    expect(ids(rankResorts(items, 2))).toEqual(['a', 'b'])
  })

  test('returns fewer than topN when fewer qualify, and nothing when none do', () => {
    expect(rankResorts([item('a', 10, 30), item('b', 2, 90)], 5)).toHaveLength(1)
    expect(rankResorts([item('a', 0, 0), item('b', 4, 0)], 5)).toEqual([])
  })

  test('does not change the input order', () => {
    const items = [item('a', 50, 10), item('b', 50, 90)]
    rankResorts(items, 5)
    expect(ids(items)).toEqual(['a', 'b'])
  })
})

describe('offSeasonPick', () => {
  const resorts = ['a', 'b', 'c', 'd']

  test('maps the random number onto the list', () => {
    expect(offSeasonPick(resorts, () => 0)).toBe('a')
    expect(offSeasonPick(resorts, () => 0.26)).toBe('b')
    expect(offSeasonPick(resorts, () => 0.99)).toBe('d')
  })

  test('picks from the list by default', () => {
    expect(resorts).toContain(offSeasonPick(resorts))
  })

  test('throws on an empty list', () => {
    expect(() => offSeasonPick([])).toThrow()
  })
})
