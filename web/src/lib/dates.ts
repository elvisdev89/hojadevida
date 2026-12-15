// new Date('2015-02-01') means midnight UTC. Formatting it in the local time zone
// (UTC-5 in Colombia) would show January 31, so the formatter also uses UTC
const monthYear = new Intl.DateTimeFormat('en', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatMonthYear(date: string): string {
  return monthYear.format(new Date(date))
}

export function formatPeriod(start: string, end: string | null): string {
  return `${formatMonthYear(start)} – ${end === null ? 'Present' : formatMonthYear(end)}`
}
