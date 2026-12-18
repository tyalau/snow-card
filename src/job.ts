import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { evaluate, type Evaluation } from './evaluate.ts'
import { buildFiles } from './files.ts'
import { fetchObservations, type Observation } from './openmeteo.ts'
import { RESORTS } from './resorts.ts'

export type JobResult = { status: 'published'; evaluation: Evaluation; files: string[] } | { status: 'kept'; reason: string }

type JobOptions = {
  outDir: URL
  fetchData?: () => Promise<Observation[]>
  now?: () => Date
  random?: () => number
}

/**
 * Fetches, scores, ranks and renders, then replaces the contents of `outDir`.
 * When the data cannot be fetched or read, `outDir` is left as it was, so the last published cards stay.
 */
export const runJob = async ({
  outDir,
  fetchData = () => fetchObservations(RESORTS),
  now = () => new Date(),
  random = Math.random,
}: JobOptions): Promise<JobResult> => {
  let observations: Observation[]
  try {
    observations = await fetchData()
  } catch (error) {
    return { status: 'kept', reason: error instanceof Error ? error.message : String(error) }
  }
  const evaluation = evaluate(RESORTS, observations, random)
  const files = buildFiles(evaluation, now().toISOString(), random)
  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })
  for (const file of files) writeFileSync(new URL(file.name, outDir), file.content)
  return { status: 'published', evaluation, files: files.map((f) => f.name) }
}
