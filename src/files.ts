import { captionFor } from './captions.ts'
import type { Evaluation } from './evaluate.ts'
import { renderCard, type Card } from './render-svg.ts'
import { buildReport, cardFileName } from './report.ts'
import { renderRotating, ROTATING_FILE } from './rotating.ts'

export type PublishedFile = { name: string; content: string }

export const REPORT_FILE = 'snow-report.json'

/** Every file the job publishes: one SVG per ranked resort in rank order (or the single off-season card), the rotating SVG for the README, and the manifest. */
export const buildFiles = (evaluation: Evaluation, generatedAt: string, random: () => number = Math.random): PublishedFile[] => {
  const ranked = evaluation.kind === 'ranked' ? evaluation.cards : [evaluation.card]
  const cards = ranked.map((card): Card => ({ ...card, caption: captionFor(card, random) }))
  return [
    ...cards.map((card, i): PublishedFile => ({ name: cardFileName(i + 1), content: renderCard(card) })),
    { name: ROTATING_FILE, content: renderRotating(cards) },
    { name: REPORT_FILE, content: `${JSON.stringify(buildReport(ranked, generatedAt), null, 2)}\n` },
  ]
}
