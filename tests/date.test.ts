import { describe, expect, it } from 'vitest'
import {
  availableMonths, availableYears, daysInMonth, formatThaiDate, getMonthRange,
  isMonthAvailable, isValidIsoDate, shiftDate, shiftMonth,
} from '../src/utils/date'

const today = new Date(2026, 10, 30) // 30 พ.ย. 2026

describe('daysInMonth', () => {
  it('handles leap years', () => {
    expect(daysInMonth(2024, 2)).toBe(29)
    expect(daysInMonth(2023, 2)).toBe(28)
    expect(daysInMonth(2022, 9)).toBe(30)
  })
})

describe('getMonthRange', () => {
  it('returns the full month', () => {
    expect(getMonthRange(2022, 9, today)).toEqual({ start: '2022-09-01', end: '2022-09-30' })
  })
  it('starts at the first APOD date in June 1995', () => {
    expect(getMonthRange(1995, 6, today)).toEqual({ start: '1995-06-16', end: '1995-06-30' })
  })
  it('caps end_date at today for the current month', () => {
    const mid = new Date(2026, 10, 12)
    expect(getMonthRange(2026, 11, mid)).toEqual({ start: '2026-11-01', end: '2026-11-12' })
  })
  it('returns null outside the available range', () => {
    expect(getMonthRange(1995, 5, today)).toBeNull()
    expect(getMonthRange(2026, 12, today)).toBeNull()
  })
})

describe('available years / months', () => {
  it('lists years newest first', () => {
    const ys = availableYears(today)
    expect(ys[0]).toBe(2026)
    expect(ys.at(-1)).toBe(1995)
  })
  it('limits months in the first and current year', () => {
    expect(availableMonths(1995, today)).toEqual([6, 7, 8, 9, 10, 11, 12])
    expect(availableMonths(2026, today)).toHaveLength(11)
    expect(isMonthAvailable(2026, 13, today)).toBe(false)
  })
})

describe('shift helpers', () => {
  it('shifts months across years', () => {
    expect(shiftMonth(2022, 1, -1)).toEqual({ year: 2021, month: 12 })
    expect(shiftMonth(2022, 12, 1)).toEqual({ year: 2023, month: 1 })
  })
  it('shifts dates across months', () => {
    expect(shiftDate('2022-03-01', -1)).toBe('2022-02-28')
    expect(shiftDate('2022-12-31', 1)).toBe('2023-01-01')
  })
})

describe('validation & formatting', () => {
  it('validates ISO dates', () => {
    expect(isValidIsoDate('2022-09-01')).toBe(true)
    expect(isValidIsoDate('2022-02-30')).toBe(false)
    expect(isValidIsoDate('abc')).toBe(false)
  })
  it('formats Thai dates', () => {
    expect(formatThaiDate('2022-09-01')).toBe('1 กันยายน 2565')
  })
})

import { splitRange, splitRangeInto } from '../src/utils/date'

describe('splitRange (lazy load chunks)', () => {
  it('splits a 30-day month into chunks of 8 days', () => {
    expect(splitRange('2022-09-01', '2022-09-30', 8)).toEqual([
      { start: '2022-09-01', end: '2022-09-08' },
      { start: '2022-09-09', end: '2022-09-16' },
      { start: '2022-09-17', end: '2022-09-24' },
      { start: '2022-09-25', end: '2022-09-30' },
    ])
  })
  it('handles a range shorter than one chunk', () => {
    expect(splitRange('2026-11-01', '2026-11-03', 8)).toEqual([{ start: '2026-11-01', end: '2026-11-03' }])
  })
  it('uses a smaller first chunk then larger chunks', () => {
    expect(splitRange('2026-11-01', '2026-11-30', 7, 10)).toEqual([
      { start: '2026-11-01', end: '2026-11-07' },
      { start: '2026-11-08', end: '2026-11-17' },
      { start: '2026-11-18', end: '2026-11-27' },
      { start: '2026-11-28', end: '2026-11-30' },
    ])
  })
})

describe('splitRangeInto (month in N chunks)', () => {
  const sizes = (a: string, b: string, n: number) =>
    splitRangeInto(a, b, n).map((c) => (Date.parse(c.end) - Date.parse(c.start)) / 86_400_000 + 1)
  it('splits months into at most 3 near-equal chunks', () => {
    expect(sizes('2026-10-01', '2026-10-31', 3)).toEqual([11, 10, 10])
    expect(sizes('2026-11-01', '2026-11-30', 3)).toEqual([10, 10, 10])
    expect(sizes('2026-02-01', '2026-02-28', 3)).toEqual([10, 9, 9])
  })
  it('covers the range contiguously', () => {
    expect(splitRangeInto('2026-10-01', '2026-10-31', 3)).toEqual([
      { start: '2026-10-01', end: '2026-10-11' },
      { start: '2026-10-12', end: '2026-10-21' },
      { start: '2026-10-22', end: '2026-10-31' },
    ])
  })
  it('uses fewer chunks for short ranges', () => {
    expect(sizes('2026-11-01', '2026-11-02', 3)).toEqual([1, 1])
    expect(sizes('2026-11-01', '2026-11-01', 3)).toEqual([1])
  })
})
