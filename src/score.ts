import { MIN_DEPTH_CM } from './config.ts'
import { precipitationLayer, type Weather } from './weather.ts'

export type ScoreLabel = 'Great' | 'Good' | 'Marginal' | 'Skip it' | 'off'

export type ScoreInput = {
  depthCm: number
  snow24Cm: number
  tempC: number
  windMs: number
  weather: Weather
}

export type Score = { score: number; label: ScoreLabel }

/** Visibility points (0-10) by weather state. */
const VISIBILITY: Readonly<Record<Weather, number>> = {
  clear: 10,
  partly: 9,
  cloudy: 6,
  fog: 2,
  light: 7,
  snow: 5,
  heavy: 1,
  rain: 0,
  storm: 0,
}

/** The best possible raw total: depth 40 + new snow 25 + temperature 15 + visibility 10. */
const MAX_RAW = 90

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value))

const depthPoints = (depthCm: number): number => 40 * Math.min(1, Math.sqrt(depthCm / 120))

const newSnowPoints = (snow24Cm: number): number => 25 * Math.min(1, snow24Cm / 25)

const temperaturePoints = (tempC: number): number => {
  if (tempC <= -15) return 8
  if (tempC <= -3) return 15
  if (tempC <= 0) return 10
  if (tempC <= 2) return 4
  return 0
}

const windPenalty = (windMs: number): number => 15 * clamp((windMs - 8) / 12, 0, 1)

export const labelFor = (score: number): Exclude<ScoreLabel, 'off'> => {
  if (score >= 65) return 'Great'
  if (score >= 45) return 'Good'
  if (score >= 28) return 'Marginal'
  return 'Skip it'
}

/** Snowboard score 0-100 from the modelled conditions (spec section 4). */
export const scoreResort = (input: ScoreInput): Score => {
  if (input.depthCm < MIN_DEPTH_CM) return { score: 0, label: 'off' }
  const rainPenalty = precipitationLayer(input.weather, input.tempC) === 'rain' ? 10 : 0
  const raw =
    depthPoints(input.depthCm) +
    newSnowPoints(input.snow24Cm) +
    temperaturePoints(input.tempC) +
    VISIBILITY[input.weather] -
    windPenalty(input.windMs) -
    rainPenalty
  const score = Math.round(clamp((raw / MAX_RAW) * 100, 0, 100))
  return { score, label: labelFor(score) }
}

export type Chip = 'Fresh snow' | 'Cold and calm'

/** Chips next to the badge. Both are measured facts, with no claim about the snow. */
export const chipsFor = (input: Pick<ScoreInput, 'snow24Cm' | 'tempC' | 'windMs'>): Chip[] => {
  const chips: Chip[] = []
  if (input.snow24Cm >= 15) chips.push('Fresh snow')
  if (input.tempC <= -5 && input.windMs < 10) chips.push('Cold and calm')
  return chips
}
