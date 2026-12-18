// Entry point of the scheduled job: fetch, score, rank and render the resorts into out/snow, then print the table.
import { runJob } from './job.ts'
import { formatTable } from './table.ts'

const result = await runJob({ outDir: new URL('../out/snow/', import.meta.url) })

if (result.status === 'kept') {
  console.warn(`::warning::Open-Meteo data was not usable, so the published cards stay as they are. ${result.reason}`)
} else {
  console.log(formatTable(result.evaluation))
  console.log(`\nWrote ${result.files.join(', ')} to out/snow`)
}
