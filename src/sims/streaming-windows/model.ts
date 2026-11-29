// Streaming windows: a five-minute stream of dock lock events, counted per
// fixed interval or over a rolling window as the events arrive, next to a
// batch job that can only count once all the data is in. Time is in seconds
// from the start of the stream.
import { z } from 'zod'

const nonEmpty = z.string().trim().min(1)
const seconds = z.number().int().positive()

export const paramsSchema = z
  .object({
    /** Length of the stream in seconds. */
    duration: seconds,
    /** What one event is, e.g. "a bike locked into a dock". */
    eventLabel: nonEmpty,
    events: z.array(z.object({ t: z.number().int().nonnegative(), station: nonEmpty })).min(20),
    intervalSizes: z.array(seconds).min(2),
    rollingSizes: z.array(seconds).min(2),
  })
  .superRefine((p, ctx) => {
    p.events.forEach((e, i) => {
      if (e.t >= p.duration) ctx.addIssue({ code: 'custom', message: `event ${i} at ${e.t}s is after the stream ends` })
      if (i > 0 && e.t <= p.events[i - 1]!.t) ctx.addIssue({ code: 'custom', message: `event ${i} is not after the one before it` })
    })
    for (const size of p.intervalSizes)
      if (p.duration % size !== 0) ctx.addIssue({ code: 'custom', message: `interval ${size}s doesn't divide the ${p.duration}s stream` })
  })

export type WindowsParams = z.infer<typeof paramsSchema>
export type StreamEvent = WindowsParams['events'][number]

/** Events that have arrived by time `now` (an event at exactly `now` has arrived). */
export const arrived = (events: readonly StreamEvent[], now: number) => events.filter((e) => e.t <= now)

export interface Interval {
  start: number
  end: number
  /** Events counted so far: each event belongs to the interval with start ≤ t < end. */
  count: number
  /** The interval has ended, so its count is final. */
  closed: boolean
}

/** Fixed, back-to-back intervals from the start of the stream up to `now` (and its end); later intervals haven't begun. */
export function intervals(events: readonly StreamEvent[], size: number, now: number, duration: number): Interval[] {
  const seen = arrived(events, now)
  const result: Interval[] = []
  for (let start = 0; start <= now && start < duration; start += size) {
    const end = start + size
    result.push({ start, end, count: seen.filter((e) => e.t >= start && e.t < end).length, closed: end <= now })
  }
  return result
}

/** Events in the rolling window of the last `size` seconds at time `now`: now − size < t ≤ now. */
export const rollingCount = (events: readonly StreamEvent[], size: number, now: number) =>
  events.filter((e) => e.t > now - size && e.t <= now).length

/** The rolling count at every whole second from 0 to `now`, for a small chart. */
export const rollingSeries = (events: readonly StreamEvent[], size: number, now: number) =>
  Array.from({ length: now + 1 }, (_, t) => rollingCount(events, size, t))

/** The batch job's answer: nothing until the stream has ended, then the total. */
export const batchTotal = (events: readonly StreamEvent[], duration: number, now: number) => (now >= duration ? events.length : null)

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
