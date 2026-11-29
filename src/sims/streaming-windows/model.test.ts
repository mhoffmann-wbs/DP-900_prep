import { describe, expect, it } from 'vitest'
import data from '../../content/sims/streaming-windows.json'
import { arrived, batchTotal, clock, intervals, paramsSchema, rollingCount, rollingSeries } from './model'

const params = paramsSchema.parse(data.params)
const ev = (...ts: number[]) => ts.map((t) => ({ t, station: 'Ferry Pier' }))

describe('streaming windows', () => {
  it('puts an event on a boundary into the interval that starts there', () => {
    expect(intervals(ev(0, 29, 30, 59, 60), 30, 89, 300)).toEqual([
      { start: 0, end: 30, count: 2, closed: true },
      { start: 30, end: 60, count: 2, closed: true },
      { start: 60, end: 90, count: 1, closed: false },
    ])
  })

  it('counts only events that have arrived', () => {
    expect(intervals(ev(5, 20, 40), 30, 10, 300)).toEqual([{ start: 0, end: 30, count: 1, closed: false }])
    expect(arrived(ev(5, 10, 11), 10)).toHaveLength(2)
  })

  it('looks back over the last N seconds for the rolling count, excluding the event N seconds ago', () => {
    expect(rollingCount(ev(0, 10, 30, 31), 30, 30)).toBe(2)
    expect(rollingCount(ev(0, 10, 30, 31), 30, 31)).toBe(3)
    expect(rollingSeries(ev(1, 2), 2, 4)).toEqual([0, 1, 2, 1, 0])
  })

  it('adds the closed intervals up to the batch total once the stream has ended', () => {
    for (const size of params.intervalSizes) {
      const all = intervals(params.events, size, params.duration, params.duration)
      expect(all.every((i) => i.closed), `${size}s: all closed at the end`).toBe(true)
      expect(all.reduce((n, i) => n + i.count, 0), `${size}s`).toBe(params.events.length)
    }
    expect(batchTotal(params.events, params.duration, params.duration - 1)).toBeNull()
    expect(batchTotal(params.events, params.duration, params.duration)).toBe(params.events.length)
  })

  it('has a busy spell, so interval counts differ', () => {
    const counts = intervals(params.events, 60, params.duration, params.duration).map((i) => i.count)
    expect(Math.max(...counts)).toBeGreaterThan(Math.min(...counts) + 2)
  })

  it('rejects events out of order or after the end, and formats a clock', () => {
    expect(paramsSchema.safeParse({ ...data.params, events: [...data.params.events].reverse() }).success).toBe(false)
    expect(paramsSchema.safeParse({ ...data.params, events: [...data.params.events, { t: 9999, station: 'X' }] }).success).toBe(false)
    expect(clock(125)).toBe('2:05')
  })
})
