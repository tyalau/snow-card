import { liftMoving } from './config.ts'

export type TimeOfDay = 'dawn' | 'day' | 'golden' | 'night'
export type DepthTier = 'none' | 'thin' | 'base' | 'deep' | 'buried'
export type FreshTier = 'none' | 'some' | 'fresh'
export type TempBand = 'frost' | 'cold' | 'mild'
export type WindTier = 'calm' | 'breezy' | 'strong' | 'high'

export type SceneInput = {
  /** Local time of the data, `YYYY-MM-DDTHH:mm`. */
  time: string
  sunrise: string
  sunset: string
  depthCm: number
  snow24Cm: number
  tempC: number
  windMs: number
  /** The off-season card has no chairs moving, whatever the hour. */
  offSeason: boolean
}

export type SceneState = {
  timeOfDay: TimeOfDay
  depthTier: DepthTier
  freshTier: FreshTier
  tempBand: TempBand
  windTier: WindTier
  liftMoving: boolean
  /** How far the sun is along its path, 0 at sunrise and 1 at sunset. */
  dayFraction: number
}

/** Minutes since midnight of a `YYYY-MM-DDTHH:mm` string. */
export const minutesOfDay = (iso: string): number => Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16))

export const timeOfDayAt = (nowMin: number, sunriseMin: number, sunsetMin: number): TimeOfDay => {
  if (nowMin >= sunriseMin - 45 && nowMin < sunriseMin + 60) return 'dawn'
  if (nowMin >= sunriseMin + 60 && nowMin < sunsetMin - 90) return 'day'
  if (nowMin >= sunsetMin - 90 && nowMin < sunsetMin + 30) return 'golden'
  return 'night'
}

export const depthTierOf = (depthCm: number): DepthTier => {
  if (depthCm < 5) return 'none'
  if (depthCm < 30) return 'thin'
  if (depthCm < 80) return 'base'
  if (depthCm <= 150) return 'deep'
  return 'buried'
}

export const freshTierOf = (snow24Cm: number): FreshTier => {
  if (snow24Cm < 5) return 'none'
  if (snow24Cm < 15) return 'some'
  return 'fresh'
}

export const tempBandOf = (tempC: number): TempBand => {
  if (tempC <= -10) return 'frost'
  if (tempC > 1) return 'mild'
  return 'cold'
}

export const windTierOf = (windMs: number): WindTier => {
  if (windMs < 5) return 'calm'
  if (windMs < 10) return 'breezy'
  if (windMs < 15) return 'strong'
  return 'high'
}

/** Data and time to the derived states of spec section 3. */
export const deriveSceneState = (input: SceneInput): SceneState => {
  const now = minutesOfDay(input.time)
  const sunrise = minutesOfDay(input.sunrise)
  const sunset = minutesOfDay(input.sunset)
  return {
    timeOfDay: timeOfDayAt(now, sunrise, sunset),
    depthTier: depthTierOf(input.depthCm),
    freshTier: freshTierOf(input.snow24Cm),
    tempBand: tempBandOf(input.tempC),
    windTier: windTierOf(input.windMs),
    liftMoving: !input.offSeason && liftMoving(Math.floor(now / 60)),
    dayFraction: Math.min(1, Math.max(0, (now - sunrise) / (sunset - sunrise))),
  }
}
