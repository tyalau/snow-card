import { z } from 'zod'
import type { Resort } from './resorts.ts'

export type Observation = {
  resortId: string
  /** Local time of the data in Japan, `YYYY-MM-DDTHH:mm`. */
  time: string
  depthCm: number
  snow24Cm: number
  tempC: number
  windMs: number
  weatherCode: number
  cloudPct: number
  /** Today's sunrise and sunset in Japan time, `YYYY-MM-DDTHH:mm`. */
  sunrise: string
  sunset: string
}

const ENDPOINT = 'https://api.open-meteo.com/v1/forecast'

/** One request for all resorts: the last 24 hours and the current values. */
export const buildUrl = (resorts: readonly Resort[]): string => {
  const params = new URLSearchParams({
    latitude: resorts.map((r) => r.lat).join(','),
    longitude: resorts.map((r) => r.lon).join(','),
    elevation: resorts.map((r) => r.elevationM).join(','),
    timezone: 'Asia/Tokyo',
    wind_speed_unit: 'ms',
    current: 'temperature_2m,wind_speed_10m,weather_code,cloud_cover',
    hourly: 'snow_depth,snowfall',
    daily: 'sunrise,sunset',
    past_days: '1',
    forecast_days: '1',
  })
  return `${ENDPOINT}?${params.toString().replaceAll('%2C', ',')}`
}

/** The model leaves snow values empty (null) when there is none. */
const snowSeries = z.array(z.number().nullable())

const Location = z.object({
  latitude: z.number(),
  longitude: z.number(),
  elevation: z.number(),
  current: z.object({
    time: z.string(),
    temperature_2m: z.number(),
    wind_speed_10m: z.number(),
    weather_code: z.number(),
    cloud_cover: z.number(),
  }),
  hourly: z.object({ time: z.array(z.string()), snow_depth: snowSeries, snowfall: snowSeries }),
  daily: z.object({ time: z.array(z.string()), sunrise: z.array(z.string()), sunset: z.array(z.string()) }),
})

type RawLocation = z.infer<typeof Location>

const ApiError = z.object({ error: z.literal(true), reason: z.string() })

/** Open-Meteo snaps the point to its model grid, which moves it by up to about 0.06 degrees. */
const GRID_TOLERANCE_DEG = 0.1

/** Whole number, with no negative zero. */
const whole = (value: number): number => Math.round(value) || 0

const describe = (error: z.ZodError): string =>
  error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')

/** Locations come back in request order. A different point means the data belongs to another resort. */
const checkLocation = (raw: RawLocation, resort: Resort): void => {
  if (Math.abs(raw.latitude - resort.lat) > GRID_TOLERANCE_DEG || Math.abs(raw.longitude - resort.lon) > GRID_TOLERANCE_DEG) {
    throw new Error(
      `Open-Meteo response: ${resort.id} came back for ${raw.latitude}, ${raw.longitude}, not ${resort.lat}, ${resort.lon}`
    )
  }
  if (Math.abs(raw.elevation - resort.elevationM) >= 1) {
    throw new Error(`Open-Meteo response: ${resort.id} came back for ${raw.elevation} m, not ${resort.elevationM} m`)
  }
}

const parseLocation = (input: unknown, resort: Resort): Observation => {
  const parsed = Location.safeParse(input)
  if (!parsed.success) throw new Error(`Open-Meteo response: ${resort.id} has bad data (${describe(parsed.error)})`)
  const { current, hourly, daily } = parsed.data
  checkLocation(parsed.data, resort)

  const index = hourly.time.indexOf(`${current.time.slice(0, 13)}:00`)
  if (index < 23) throw new Error(`Open-Meteo response: ${resort.id} has under 24 hours of history before ${current.time}`)
  const last24 = hourly.snowfall.slice(index - 23, index + 1).reduce<number>((sum, value) => sum + (value ?? 0), 0)

  const day = current.time.slice(0, 10)
  const dayIndex = daily.time.indexOf(day)
  const sunrise = daily.sunrise[dayIndex]
  const sunset = daily.sunset[dayIndex]
  if (sunrise === undefined || sunset === undefined)
    throw new Error(`Open-Meteo response: ${resort.id} has no sunrise or sunset for ${day}`)

  return {
    resortId: resort.id,
    time: current.time,
    depthCm: whole((hourly.snow_depth[index] ?? 0) * 100),
    snow24Cm: whole(last24),
    tempC: whole(current.temperature_2m),
    windMs: whole(current.wind_speed_10m),
    weatherCode: current.weather_code,
    cloudPct: current.cloud_cover,
    sunrise,
    sunset,
  }
}

/** Turns the batched response into one observation per resort, in the order of `resorts`. Throws on anything unexpected. */
export const parseResponse = (json: unknown, resorts: readonly Resort[]): Observation[] => {
  const apiError = ApiError.safeParse(json)
  if (apiError.success) throw new Error(`Open-Meteo error: ${apiError.data.reason}`)
  // A request for one location returns an object, for several an array.
  const locations: unknown[] = Array.isArray(json) ? json : [json]
  if (locations.length !== resorts.length) {
    throw new Error(`Open-Meteo response: expected ${resorts.length} locations, got ${locations.length}`)
  }
  return resorts.map((resort, i) => parseLocation(locations[i], resort))
}

export const fetchObservations = async (resorts: readonly Resort[], fetchFn: typeof fetch = fetch): Promise<Observation[]> => {
  const response = await fetchFn(buildUrl(resorts))
  if (!response.ok) throw new Error(`Open-Meteo request failed: HTTP ${response.status}`)
  return parseResponse(await response.json(), resorts)
}
