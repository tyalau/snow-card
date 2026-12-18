import { describe, expect, test } from 'vitest'
import { CAPTIONS, poolFor } from './captions.ts'
import { galleryStates } from './gallery-states.ts'

const states = galleryStates()

describe('galleryStates', () => {
  test('ids are unique, because each one is a file name', () => {
    const ids = states.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  test('covers every time of day with every weather state', () => {
    const times = ['dawn', 'day', 'golden', 'night']
    const weathers = ['clear', 'partly', 'cloudy', 'fog', 'rain', 'light', 'snow', 'heavy', 'storm']
    for (const time of times) for (const weather of weathers) expect(states.map((s) => s.id)).toContain(`time-${time}-${weather}`)
  })

  test('the label states have the label they are named for', () => {
    for (const [id, label] of [
      ['great', 'Great'],
      ['good', 'Good'],
      ['marginal', 'Marginal'],
      ['skip', 'Skip it'],
    ] as const) {
      const s = states.find((x) => x.id === `label-${id}`)
      expect(s?.card !== 'placeholder' && s?.card.label).toBe(label)
    }
  })

  test('the off-season states are off, and every caption is a line of its pool', () => {
    for (const s of states) {
      if (s.card === 'placeholder') continue
      if (s.id.startsWith('off-season-') && s.id !== 'off-season-snowing') expect(s.card.label).toBe('off')
      const pool: readonly string[] = CAPTIONS[poolFor(s.card)]
      expect(pool).toContain(s.card.caption)
    }
  })
})
