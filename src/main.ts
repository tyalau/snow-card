// Entry point of the scheduled job: fetch, score and rank the resorts, then print the table.
import { evaluate } from './evaluate.ts'
import { fetchObservations } from './openmeteo.ts'
import { RESORTS } from './resorts.ts'
import { formatTable } from './table.ts'

const observations = await fetchObservations(RESORTS)
console.log(formatTable(evaluate(RESORTS, observations)))
