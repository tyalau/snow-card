import { describe, expect, test } from 'vitest'
import { RESORTS } from './resorts.ts'

describe('RESORTS', () => {
  test('are the 16 candidates of the spec, in the spec order', () => {
    expect(RESORTS.map((r) => r.nameEn)).toEqual([
      'Niseko Grand Hirafu',
      'Rusutsu',
      'Kiroro',
      'Furano',
      'Sahoro',
      'Appi Kogen',
      'Zao Onsen',
      'Nekoma Mountain',
      'Myoko Akakura',
      'Naeba',
      'GALA Yuzawa',
      'Ishiuchi Maruyama',
      'Hakuba Happo-one',
      'Nozawa Onsen',
      'Shiga Kogen',
      'Marunuma Kogen',
    ])
  })

  test('ids are unique', () => {
    expect(new Set(RESORTS.map((r) => r.id)).size).toBe(RESORTS.length)
  })

  test('every resort has coordinates in Japan and a plausible elevation', () => {
    for (const r of RESORTS) {
      expect(r.lat, r.id).toBeGreaterThan(30)
      expect(r.lat, r.id).toBeLessThan(46)
      expect(r.lon, r.id).toBeGreaterThan(128)
      expect(r.lon, r.id).toBeLessThan(147)
      expect(r.elevationM, r.id).toBeGreaterThan(300)
      expect(r.elevationM, r.id).toBeLessThan(2500)
    }
  })

  test('the Yuzawa resorts show Niigata', () => {
    for (const id of ['naeba', 'gala', 'ishiuchi']) {
      expect(RESORTS.find((r) => r.id === id)?.prefecture).toBe('Niigata')
    }
  })
})
