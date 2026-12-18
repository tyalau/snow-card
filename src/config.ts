import { z } from 'zod'

export const DEFAULT_TOP_N = 5

/** The size of the pool of candidates, so the most cards that can be ranked. */
export const MAX_TOP_N = 16

/** How long the rotating image shows each card, in whole seconds. */
export const DEFAULT_SLIDE_SECONDS = 6
export const MIN_SLIDE_SECONDS = 2
export const MAX_SLIDE_SECONDS = 30

const Env = z.object({
  TOP_N: z.coerce.number().int().min(1).max(MAX_TOP_N).default(DEFAULT_TOP_N),
  SLIDE_SECONDS: z.coerce.number().int().min(MIN_SLIDE_SECONDS).max(MAX_SLIDE_SECONDS).default(DEFAULT_SLIDE_SECONDS),
})

/** Reads the settings from environment variables. A value that is not valid throws, so a bad setting fails the run. */
export const parseEnv = (env: Readonly<Record<string, string | undefined>>): z.infer<typeof Env> =>
  // An empty variable counts as not set, as GitHub passes one for a repository variable that does not exist.
  Env.parse({ TOP_N: env.TOP_N?.trim() || undefined, SLIDE_SECONDS: env.SLIDE_SECONDS?.trim() || undefined })

/** How many ranked cards the job publishes (`TOP_N`) and how long the rotating image shows each one (`SLIDE_SECONDS`). */
export const { TOP_N, SLIDE_SECONDS } = parseEnv(process.env)

/** A resort only qualifies for the ranking with at least this much snow on the ground. */
export const MIN_DEPTH_CM = 5

/** Generic chair schedule in resort local time: a visual cue, not resort status. */
export const LIFT_OPEN = 7
export const LIFT_CLOSE = 17

/** Whether the chairs animate at the given local hour (07:00 up to, not including, 17:00). */
export const liftMoving = (localHour: number): boolean => localHour >= LIFT_OPEN && localHour < LIFT_CLOSE
