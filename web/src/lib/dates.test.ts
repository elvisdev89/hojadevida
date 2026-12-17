import { expect, test } from 'vitest'
import { formatMonthYear, formatPeriod } from './dates.ts'

test('the tests run in a time zone behind UTC', () => {
  // Midnight UTC of February 1 is still January 31 in Bogota: the trap is set
  expect(new Date('2015-02-01').getDate()).toBe(31)
})

test('formatMonthYear does not move the date to the previous month', () => {
  expect(formatMonthYear('2015-02-01')).toBe('Feb 2015')
})

test('formatPeriod shows the start and end months', () => {
  expect(formatPeriod('2015-02-01', '2019-12-01')).toBe('Feb 2015 – Dec 2019')
})

test('formatPeriod shows Present when there is no end date', () => {
  expect(formatPeriod('2020-01-01', null)).toBe('Jan 2020 – Present')
})
