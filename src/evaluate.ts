import type { Observation } from './openmeteo.ts'
import { offSeasonPick, rankResorts } from './rank.ts'
import type { Resort } from './resorts.ts'
import { chipsFor, scoreResort, type Chip, type Score } from './score.ts'
import { precipitationLayer, weatherState, type Precipitation, type Weather } from './weather.ts'

export type Evaluated = Observation &
  Score & {
    resort: Resort
    weather: Weather
    precipitation: Precipitation
    chips: Chip[]
  }

export type Evaluation =
  { kind: 'ranked'; cards: Evaluated[]; all: Evaluated[] } | { kind: 'off-season'; card: Evaluated; all: Evaluated[] }

/** Scores every resort, then ranks the ones that qualify. With none, picks the off-season card's resort. */
export const evaluate = (
  resorts: readonly Resort[],
  observations: readonly Observation[],
  random: () => number = Math.random
): Evaluation => {
  const all = resorts.map((resort, i): Evaluated => {
    const obs = observations[i]
    if (obs === undefined) throw new Error(`No observation for ${resort.id}`)
    const weather = weatherState(obs.weatherCode, obs.cloudPct)
    return {
      ...obs,
      ...scoreResort({ ...obs, weather }),
      resort,
      weather,
      precipitation: precipitationLayer(weather, obs.tempC),
      chips: chipsFor(obs),
    }
  })
  const cards = rankResorts(all)
  if (cards.length > 0) return { kind: 'ranked', cards, all }
  return { kind: 'off-season', card: offSeasonPick(all, random), all }
}
