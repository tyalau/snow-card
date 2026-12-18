import type { Evaluated } from './evaluate.ts'
import { ROTATING_FILE } from './rotating.ts'
import type { ScoreLabel } from './score.ts'

export type ReportCard = {
  rank: number
  file: string
  resortId: string
  nameEn: string
  depthCm: number
  score: number
  label: ScoreLabel
}

/** `snow-report.json`: the ranking, in rank order, with what the website needs for each slide (spec section 6). */
export type Report = { generatedAt: string; rotating: string; cards: ReportCard[] }

export const cardFileName = (rank: number): string => `snow-${rank}.svg`

export const buildReport = (cards: readonly Evaluated[], generatedAt: string): Report => ({
  generatedAt,
  rotating: ROTATING_FILE,
  cards: cards.map((card, i) => ({
    rank: i + 1,
    file: cardFileName(i + 1),
    resortId: card.resortId,
    nameEn: card.resort.nameEn,
    depthCm: card.depthCm,
    score: card.score,
    label: card.label,
  })),
})
