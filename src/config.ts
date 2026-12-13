/** How many ranked cards the job publishes (the pool of candidates is about 8). */
export const TOP_N = 5

/** A resort only qualifies for the ranking with at least this much snow on the ground. */
export const MIN_DEPTH_CM = 5

/** Generic chair schedule in resort local time: a visual cue, not resort status. */
export const LIFT_OPEN = 7
export const LIFT_CLOSE = 17

/** Whether the chairs animate at the given local hour (07:00 up to, not including, 17:00). */
export const liftMoving = (localHour: number): boolean => localHour >= LIFT_OPEN && localHour < LIFT_CLOSE
