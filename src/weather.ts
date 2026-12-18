export type Weather = 'clear' | 'partly' | 'cloudy' | 'fog' | 'rain' | 'light' | 'snow' | 'heavy' | 'storm'

export type Precipitation = 'none' | 'light' | 'snow' | 'heavy' | 'rain'

const BY_CODE: Readonly<Record<number, Weather>> = {
  45: 'fog',
  48: 'fog',
  51: 'rain',
  53: 'rain',
  55: 'rain',
  56: 'rain',
  57: 'rain',
  61: 'rain',
  63: 'rain',
  65: 'rain',
  66: 'rain',
  67: 'rain',
  71: 'light',
  73: 'snow',
  75: 'heavy',
  77: 'light',
  80: 'rain',
  81: 'rain',
  82: 'rain',
  85: 'light',
  86: 'heavy',
  95: 'storm',
  96: 'storm',
  99: 'storm',
}

/** WMO weather code and cloud cover to the `weather` state (spec section 3). A code not in the table uses the cloud rule. */
export const weatherState = (weatherCode: number, cloudPct: number): Weather => {
  const byCode = BY_CODE[weatherCode]
  if (byCode) return byCode
  if (cloudPct < 25) return 'clear'
  if (cloudPct < 65) return 'partly'
  return 'cloudy'
}

const PRECIPITATION: Readonly<Record<Exclude<Weather, 'storm'>, Precipitation>> = {
  clear: 'none',
  partly: 'none',
  cloudy: 'none',
  fog: 'none',
  rain: 'rain',
  light: 'light',
  snow: 'snow',
  heavy: 'heavy',
}

/** Which precipitation layer is drawn. A thunderstorm is heavy snow at 1 °C or below and rain above. */
export const precipitationLayer = (weather: Weather, tempC: number): Precipitation => {
  if (weather === 'storm') return tempC <= 1 ? 'heavy' : 'rain'
  return PRECIPITATION[weather]
}
