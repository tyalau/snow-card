import type { Evaluated, Evaluation } from './evaluate.ts'

const pad = (text: string | number, width: number): string => String(text).padEnd(width)
const padLeft = (text: string | number, width: number): string => String(text).padStart(width)

const row = (rank: string, e: Evaluated): string =>
  [
    pad(rank, 4),
    pad(e.resort.nameEn, 21),
    padLeft(e.depthCm, 6),
    padLeft(e.snow24Cm, 6),
    padLeft(e.tempC, 5),
    padLeft(e.windMs, 5),
    pad(`  ${e.weather}`, 10),
    padLeft(e.label === 'off' ? '-' : e.score, 6),
    pad(`  ${e.label}`, 11),
    e.chips.join(', '),
  ].join(' ')

const HEADER = `${pad('#', 4)} ${pad('Resort', 21)} ${padLeft('cm', 6)} ${padLeft('24h', 6)} ${padLeft('°C', 5)} ${padLeft('m/s', 5)} ${pad('  weather', 10)} ${padLeft('score', 6)} ${pad('  label', 11)} chips`

/** A plain-text table for the terminal: the ranking first, then the resorts that did not qualify. */
export const formatTable = (evaluation: Evaluation): string => {
  const { all } = evaluation
  const ranked = evaluation.kind === 'ranked' ? evaluation.cards : []
  const lines = [`Data time: ${all[0]?.time ?? 'unknown'} JST`, '', HEADER]
  ranked.forEach((card, i) => lines.push(row(`#${i + 1}`, card)))
  const rankedIds = new Set(ranked.map((card) => card.resortId))
  const rest = all.filter((card) => !rankedIds.has(card.resortId))
  if (rest.length > 0) {
    lines.push('', 'Under 5 cm or outside the top list:')
    rest.forEach((card) => lines.push(row('', card)))
  }
  if (evaluation.kind === 'off-season') lines.push('', `Off-season card: ${evaluation.card.resort.nameEn}`)
  return lines.join('\n')
}
