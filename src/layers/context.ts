import type { Evaluated } from '../evaluate.ts'
import { prng } from '../prng.ts'
import { deriveSceneState, type SceneState, type TimeOfDay } from '../scene-state.ts'
import type { Weather } from '../weather.ts'

export const W = 640
export const H = 280

/** What the renderer needs for one card: the evaluated resort, its caption and, optionally, its place in the ranking. */
export type Card = Evaluated & {
  caption: string
  /** Position `n` of `of` ranked cards. Hidden when `of` is 1 and on the off-season card. */
  rank?: { n: number; of: number }
  /** The card is drawn from the last good report, this many whole hours old. */
  stale?: { hoursAgo: number }
}

export const SKY: Record<TimeOfDay, readonly [string, string]> = {
  night: ['#0a1330', '#22386b'],
  dawn: ['#43507f', '#f2a982'],
  day: ['#3f86d6', '#bcdff5'],
  golden: ['#35538f', '#f4b070'],
}
export const CLOUD: Record<TimeOfDay, string> = { night: '#3a4872', dawn: '#ecc9c6', day: '#ffffff', golden: '#f8dcc0' }
export const SNOW: Record<TimeOfDay, string> = { night: '#a9bbe0', dawn: '#f7e4e2', day: '#f7fbff', golden: '#fde7cb' }
export const ROCK: Record<TimeOfDay, string> = { night: '#1f2d52', dawn: '#5d5d80', day: '#5f7289', golden: '#6e5c70' }
export const FAR: Record<TimeOfDay, string> = { night: '#2a3b66', dawn: '#8b84a5', day: '#9bb4cf', golden: '#b99c9c' }
export const GROUND: Record<TimeOfDay, string> = { night: '#2d3b30', dawn: '#6e6b57', day: '#80905f', golden: '#8c7b56' }
export const TREE: Record<TimeOfDay, string> = { night: '#0f2236', dawn: '#2b4a48', day: '#2b5b4a', golden: '#34503f' }

type WeatherLook = { cloudFraction: number; label: string }

export const WEATHER_LOOK: Record<Weather, WeatherLook> = {
  clear: { cloudFraction: 0.05, label: 'Clear' },
  partly: { cloudFraction: 0.4, label: 'Partly cloudy' },
  cloudy: { cloudFraction: 0.8, label: 'Cloudy' },
  fog: { cloudFraction: 0.9, label: 'Fog' },
  rain: { cloudFraction: 0.9, label: 'Rain' },
  light: { cloudFraction: 0.7, label: 'Light snow' },
  snow: { cloudFraction: 0.85, label: 'Snow' },
  heavy: { cloudFraction: 0.95, label: 'Heavy snow' },
  storm: { cloudFraction: 0.95, label: 'Thunderstorm' },
}

export const clamp = (v: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, v))

const hex = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))

/** Blends colour `a` toward `b` by `t` (0 to 1). Both are `#rrggbb`. */
export const mix = (a: string, b: string, t: number): string => {
  const [ar = 0, ag = 0, ab = 0] = hex(a)
  const [br = 0, bg = 0, bb = 0] = hex(b)
  return `#${[ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
}

export type Ctx = {
  card: Card
  state: SceneState
  /** Prefix that keeps element ids unique when several cards sit in one page. */
  uid: string
  off: boolean
  /** How much of the sky the weather covers, 0 to 1. */
  cloudFraction: number
  /** The bottom sky colour after the weather has dulled it. */
  skyBottom: string
  snowColor: string
  /** Depth of the snow line on the mountains, in px from the top. */
  snowLine: number
  /** How far the snow surface is raised over the trees and lift. */
  raise: number
  /** The y of the snow surface at x, before `raise`. */
  surface: (x: number) => number
  /** A random generator seeded by the resort and a key, so the picture is the same on every run. */
  rand: (key: string) => () => number
}

export const buildContext = (card: Card, uid: string): Ctx => {
  const off = card.label === 'off'
  const state = deriveSceneState({
    time: card.time,
    sunrise: card.sunrise,
    sunset: card.sunset,
    depthCm: card.depthCm,
    snow24Cm: card.snow24Cm,
    tempC: card.tempC,
    windMs: card.windMs,
    offSeason: off,
  })
  const { cloudFraction } = WEATHER_LOOK[card.weather]
  const gray = state.timeOfDay === 'night' ? '#141b30' : '#7d8795'
  return {
    card,
    state,
    uid,
    off,
    cloudFraction,
    skyBottom: mix(SKY[state.timeOfDay][1], gray, cloudFraction * 0.6),
    snowColor: SNOW[state.timeOfDay],
    snowLine: off ? 0 : 70 + 150 * clamp(card.depthCm / 160),
    raise: Math.min(22, card.depthCm * 0.14),
    surface: (x) => 196 + 14 * Math.sin(x / 70 + 1) + (x / W) * 16,
    rand: (key) => prng(card.resortId + key),
  }
}
