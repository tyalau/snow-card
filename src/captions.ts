import type { Evaluated } from './evaluate.ts'
import { freshTierOf, windTierOf } from './scene-state.ts'

/** The caption pools of spec section 8. */
export const CAPTIONS = {
  great: [
    'The numbers look great. Wax up and go.',
    'Strong score today. Set the early alarm.',
    'Board bag by the door. The score says go.',
  ],
  good: [
    'Solid enough. Worth the early train.',
    'A decent day on paper. Pack a snack.',
    'Respectable numbers. Respectable turns.',
  ],
  marginal: [
    'Could go either way. Check the resort page.',
    'A coin flip today. Pack a spare mood.',
    'Borderline. Maybe a short session.',
  ],
  skip: ['Not today. Stay in and wax.', 'The numbers say no. Couch day.', 'Save your legs. Try again tomorrow.'],
  rain: ['Slush alert. Waterproofs on.', 'Rain in the data. Pack a dry layer.', 'Soggy one. Bring spare gloves.'],
  highWind: ['High wind today. Hold onto your hat.', 'Wind is up. Check the resort page first.'],
  freshSnow: [
    'Fresh snow in the last day. First chair energy.',
    'New snow just landed. Go be first.',
    'Fresh snow on the ground. Go early.',
  ],
  offSeason: [
    "Let's wait for the next snow season.",
    'Lifts are napping. See you in winter.',
    'No snow, no problem. Waxing the board.',
    'Out of office until the first flakes.',
  ],
} as const

export type Pool = keyof typeof CAPTIONS

const BY_LABEL = { Great: 'great', Good: 'good', Marginal: 'marginal', 'Skip it': 'skip' } as const

/** Which pool a card uses: the first rule that applies wins (spec section 8). */
export const poolFor = (card: Pick<Evaluated, 'label' | 'precipitation' | 'windMs' | 'snow24Cm'>): Pool => {
  if (card.label === 'off') return 'offSeason'
  if (card.precipitation === 'rain') return 'rain'
  if (windTierOf(card.windMs) === 'high') return 'highWind'
  if (freshTierOf(card.snow24Cm) === 'fresh') return 'freshSnow'
  return BY_LABEL[card.label]
}

/** A random line from the pool. It can change from one run to the next and can repeat. */
export const pickCaption = (pool: Pool, random: () => number = Math.random): string => {
  const lines: readonly string[] = CAPTIONS[pool]
  return lines[Math.min(lines.length - 1, Math.floor(random() * lines.length))] ?? ''
}

export const captionFor = (card: Parameters<typeof poolFor>[0], random: () => number = Math.random): string =>
  pickCaption(poolFor(card), random)
