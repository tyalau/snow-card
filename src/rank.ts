import { MIN_DEPTH_CM, TOP_N } from './config.ts'

export type Rankable = { resortId: string; depthCm: number; score: number }

/**
 * Qualifying resorts (at least MIN_DEPTH_CM), best first, at most `topN`.
 * Ties go to the deeper base, then to the position in `items`, so the order is deterministic.
 */
export const rankResorts = <T extends Rankable>(items: readonly T[], topN: number = TOP_N): T[] =>
  items
    .map((item, position) => ({ item, position }))
    .filter(({ item }) => item.depthCm >= MIN_DEPTH_CM)
    .sort((a, b) => b.item.score - a.item.score || b.item.depthCm - a.item.depthCm || a.position - b.position)
    .slice(0, topN)
    .map(({ item }) => item)

/** The resort shown on the off-season card: any of the candidates, at random. `random` returns a number in [0, 1). */
export const offSeasonPick = <T>(items: readonly T[], random: () => number = Math.random): T => {
  const item = items[Math.floor(random() * items.length)]
  if (item === undefined) throw new Error('offSeasonPick needs at least one resort')
  return item
}
