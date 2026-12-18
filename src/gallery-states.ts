import { CAPTIONS, poolFor } from './captions.ts'
import { evaluateResort } from './evaluate.ts'
import type { Observation } from './openmeteo.ts'
import type { Card } from './render-svg.ts'
import { RESORTS } from './resorts.ts'
import type { TimeOfDay } from './scene-state.ts'
import type { Weather } from './weather.ts'

/** One card to review in the gallery. `card` is a card, or the plain placeholder for the first run. */
export type GalleryState = { id: string; group: string; title: string; card: Card | 'placeholder' }

const CLOCK: Record<TimeOfDay, string> = { dawn: '06:30', day: '12:00', golden: '16:20', night: '01:45' }
const SUNRISE = '07:00'
const SUNSET = '16:10'
const DATE = '2026-12-18'

/** A representative WMO code for each weather state, so the card is derived the way a real one is. */
const CODE: Record<Weather, { weatherCode: number; cloudPct: number }> = {
  clear: { weatherCode: 0, cloudPct: 5 },
  partly: { weatherCode: 2, cloudPct: 40 },
  cloudy: { weatherCode: 3, cloudPct: 90 },
  fog: { weatherCode: 45, cloudPct: 95 },
  rain: { weatherCode: 63, cloudPct: 95 },
  light: { weatherCode: 71, cloudPct: 80 },
  snow: { weatherCode: 73, cloudPct: 90 },
  heavy: { weatherCode: 75, cloudPct: 95 },
  storm: { weatherCode: 95, cloudPct: 95 },
}

const WEATHERS: readonly Weather[] = ['clear', 'partly', 'cloudy', 'fog', 'rain', 'light', 'snow', 'heavy', 'storm']
const TIMES: readonly TimeOfDay[] = ['dawn', 'day', 'golden', 'night']

type Spec = {
  time?: TimeOfDay
  weather?: Weather
  depthCm?: number
  snow24Cm?: number
  tempC?: number
  windMs?: number
  rank?: Card['rank']
  stale?: Card['stale']
}

/** The longest line of a pool, so the gallery shows the widest caption the card can carry. */
const longest = (lines: readonly string[]): string => lines.reduce((a, b) => (b.length > a.length ? b : a), '')

let next = 0

const make = (spec: Spec): Card => {
  const resort = RESORTS[next++ % RESORTS.length]
  if (!resort) throw new Error('RESORTS is empty')
  const weather = spec.weather ?? 'clear'
  const obs: Observation = {
    resortId: resort.id,
    time: `${DATE}T${CLOCK[spec.time ?? 'day']}`,
    depthCm: spec.depthCm ?? 60,
    snow24Cm: spec.snow24Cm ?? 0,
    tempC: spec.tempC ?? -5,
    windMs: spec.windMs ?? 3,
    ...CODE[weather],
    sunrise: `${DATE}T${SUNRISE}`,
    sunset: `${DATE}T${SUNSET}`,
  }
  const evaluated = evaluateResort(resort, obs)
  const caption = longest(CAPTIONS[poolFor(evaluated)])
  const card: Card = { ...evaluated, caption }
  if (spec.rank) card.rank = spec.rank
  if (spec.stale) card.stale = spec.stale
  return card
}

const state = (id: string, group: string, title: string, spec: Spec): GalleryState => ({ id, group, title, card: make(spec) })

/** The variant matrix of spec section 7: time of day by weather, then one row per layer state and special state. */
export const galleryStates = (): GalleryState[] => {
  next = 0
  const out: GalleryState[] = []
  const rank = { n: 2, of: 5 }

  for (const time of TIMES) {
    for (const weather of WEATHERS) {
      const falling = ['light', 'snow', 'heavy', 'rain', 'storm'].includes(weather)
      out.push(
        state(`time-${time}-${weather}`, 'Time of day by weather', `${time}, ${weather}`, {
          time,
          weather,
          snow24Cm: falling ? 8 : 0,
          tempC: weather === 'rain' ? 3 : -5,
          rank,
        })
      )
    }
  }

  const depths: [string, number][] = [
    ['none', 0],
    ['thin', 15],
    ['base', 50],
    ['deep', 100],
    ['buried', 180],
  ]
  for (const [tier, depthCm] of depths) {
    out.push(state(`depth-${tier}`, 'Snow depth', `${tier}, ${depthCm} cm`, { depthCm, rank }))
  }

  for (const [tier, snow24Cm] of [
    ['none', 2],
    ['some', 8],
    ['fresh', 22],
  ] as const) {
    out.push(state(`fresh-${tier}`, 'New snow in 24 hours', `${tier}, ${snow24Cm} cm`, { snow24Cm, rank }))
  }

  for (const [band, tempC, weather] of [
    ['frost', -15, 'clear'],
    ['cold', -4, 'clear'],
    ['mild', 3, 'clear'],
    ['rain', 3, 'rain'],
  ] as const) {
    out.push(state(`temp-${band}`, 'Temperature', `${band}, ${tempC} °C`, { tempC, weather, rank }))
  }

  for (const [tier, windMs] of [
    ['calm', 2],
    ['breezy', 7],
    ['strong', 12],
    ['high', 18],
  ] as const) {
    out.push(state(`wind-${tier}`, 'Wind', `${tier}, ${windMs} m/s`, { windMs, weather: 'snow', snow24Cm: 6, rank }))
  }

  const labels: [string, Spec][] = [
    ['great', { depthCm: 130, snow24Cm: 10, tempC: -6, windMs: 2, weather: 'clear' }],
    ['good', { depthCm: 40, snow24Cm: 5, tempC: -6, windMs: 2, weather: 'partly' }],
    ['marginal', { depthCm: 20, snow24Cm: 0, tempC: -1, windMs: 2, weather: 'cloudy' }],
    ['skip', { depthCm: 8, snow24Cm: 0, tempC: 3, windMs: 12, weather: 'cloudy' }],
  ]
  for (const [label, spec] of labels) out.push(state(`label-${label}`, 'Score label and face', label, { ...spec, rank }))

  out.push(state('rank-one-of-one', 'Rank pill', 'one ranked card: no pill', { rank: { n: 1, of: 1 } }))
  out.push(state('rank-last', 'Rank pill', '#5 of 5', { rank: { n: 5, of: 5 } }))

  for (const time of TIMES)
    out.push(state(`off-season-${time}`, 'Off-season', `off-season, ${time}`, { time, depthCm: 0, tempC: 6 }))
  out.push(
    state('off-season-snowing', 'Off-season', 'off-season with 3 cm and snow in the air', {
      depthCm: 3,
      weather: 'snow',
      snow24Cm: 2,
      tempC: -1,
    })
  )
  out.push(
    state('stale', 'Stale data', 'stale, 3 hours old', {
      depthCm: 80,
      snow24Cm: 12,
      weather: 'snow',
      stale: { hoursAgo: 3 },
      rank,
    })
  )
  out.push({ id: 'placeholder', group: 'First run', title: 'no report yet', card: 'placeholder' })
  return out
}

/** Five ranked cards for the rotating README image, each a different resort and time of day. */
export const rotatingCards = (): Card[] => {
  const specs: Spec[] = [
    { time: 'day', weather: 'snow', depthCm: 90, snow24Cm: 12 },
    { time: 'golden', weather: 'clear', depthCm: 70 },
    { time: 'night', weather: 'light', depthCm: 50, snow24Cm: 6 },
    { time: 'dawn', weather: 'partly', depthCm: 40 },
    { time: 'day', weather: 'fog', depthCm: 30 },
  ]
  return specs.map((spec, i) => make({ ...spec, rank: { n: i + 1, of: specs.length } }))
}
