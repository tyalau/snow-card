import type { TimeOfDay } from '../scene-state.ts'
import type { ScoreLabel } from '../score.ts'
import type { Weather } from '../weather.ts'
import { clamp } from './context.ts'

const STROKE = '#fff'
const WIDTH = 1.5

const group = (x: number, y: number, body: string, scale = 0.8): string =>
  `<g transform="translate(${x} ${y}) scale(${scale})" stroke="${STROKE}" stroke-width="${WIDTH}" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</g>`

/** A ruler whose faint fill follows the depth (0 to 200 cm). */
export const depthIcon = (x: number, y: number, depthCm: number): string => {
  const h = 24
  const fill = clamp(depthCm / 200) * h
  let ticks = ''
  for (let i = 0; i <= 3; i++) {
    const ty = ((h * i) / 3).toFixed(1)
    ticks += `<line x1="-3" x2="0" y1="${ty}" y2="${ty}" stroke="${STROKE}" stroke-width="1" opacity=".8"/>`
  }
  return `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="7" height="${h}" rx="1.8" fill="none" stroke="${STROKE}" stroke-width="1.2"/><rect x="1" y="${(h - fill).toFixed(1)}" width="5" height="${fill.toFixed(1)}" rx="1" fill="#fff" opacity=".45"/>${ticks}</g>`
}

export const snowflakeIcon = (x: number, y: number): string => group(x, y, '<path d="M0-6V6M-5.2-3L5.2 3M-5.2 3L5.2-3"/>')

/** A thermometer whose mercury follows the temperature (-20 to +20 °C). */
export const temperatureIcon = (x: number, y: number, tempC: number): string => {
  const level = clamp((tempC + 20) / 40)
  return group(
    x,
    y,
    `<rect x="-2.3" y="-7" width="4.6" height="10.5" rx="2.3"/><circle cx="0" cy="5" r="3.4"/><path d="M0 ${(3 - level * 7).toFixed(1)}V5" stroke-width="1.9"/>`
  )
}

export const windIcon = (x: number, y: number): string =>
  group(x, y, '<path d="M-7-3H3.5a2.5 2.5 0 1 0-2.5-2.5"/><path d="M-7 1H6a2.5 2.5 0 1 1-2.5 2.5"/><path d="M-7 5H1"/>')

const CLOUD_PATH = (fill: string): string =>
  `<path d="M-5 4H4a3 3 0 0 0 .4-6a4.2 4.2 0 0 0-8-.6A3.4 3.4 0 0 0-5 4z" fill="${fill}"/>`
const MOON = '<path d="M2-6A6.5 6.5 0 1 0 6 3 5 5 0 0 1 2-6z"/>'

const sun = (cx: number, cy: number, r: number): string => {
  let rays = ''
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    rays += `<line x1="${(cx + Math.cos(a) * (r + 1.8)).toFixed(1)}" y1="${(cy + Math.sin(a) * (r + 1.8)).toFixed(1)}" x2="${(cx + Math.cos(a) * (r + 3.4)).toFixed(1)}" y2="${(cy + Math.sin(a) * (r + 3.4)).toFixed(1)}"/>`
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r}"/>${rays}`
}

/** The weather icon of spec section 3, with a moon in place of the sun after dark. */
export const weatherIcon = (x: number, y: number, weather: Weather, timeOfDay: TimeOfDay): string => {
  const night = timeOfDay === 'night'
  const cloud = `<g transform="translate(0 -2)">${CLOUD_PATH('none')}</g>`
  let body: string
  switch (weather) {
    case 'clear':
      body = night ? MOON : sun(0, 0, 3.2)
      break
    case 'partly':
      body = `${night ? `<g transform="translate(-3 -3) scale(.7)">${MOON}</g>` : sun(-3.2, -3.2, 2.2)}<g transform="translate(2 2)">${CLOUD_PATH('#101a33')}</g>`
      break
    case 'cloudy':
      body = `<g transform="translate(0 1)">${CLOUD_PATH('none')}</g>`
      break
    case 'fog':
      body = `${cloud}<path d="M-6 6.2H6M-4 9H7"/>`
      break
    case 'storm':
      body = `${cloud}<path d="M1.5 3.5L-1.5 7H1.5L-1.5 10.5"/>`
      break
    case 'rain':
      body = `${cloud}<path d="M-4 5l-1 3M0 5l-1 3M4 5l-1 3"/>`
      break
    case 'light':
    case 'snow':
    case 'heavy': {
      const dots = weather === 'light' ? [0] : weather === 'snow' ? [-3, 3] : [-4, 0, 4]
      body = cloud + dots.map((px) => `<circle cx="${px}" cy="7.5" r="1" fill="#fff" stroke="none"/>`).join('')
      break
    }
  }
  return group(x, y, body)
}

const MOUTH: Record<Exclude<ScoreLabel, 'off'>, string> = {
  Great: '<path d="M-5.5 1.5Q0 9 5.5 1.5Z"/>',
  Good: '<path d="M-4.5 3Q0 6.5 4.5 3"/>',
  Marginal: '<path d="M-4 5H4"/>',
  'Skip it': '<path d="M-4.5 6.5Q0 2.5 4.5 6.5"/>',
}

/** The score face: open grin for Great, a smile for Good, flat for Marginal and a frown for Skip it*/
export const scoreFace = (cx: number, cy: number, label: Exclude<ScoreLabel, 'off'>): string =>
  `<g transform="translate(${cx} ${cy})" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><circle r="11"/><circle cx="-3.6" cy="-2.2" r=".9" fill="#fff" stroke="none"/><circle cx="3.6" cy="-2.2" r=".9" fill="#fff" stroke="none"/>${MOUTH[label]}</g>`
