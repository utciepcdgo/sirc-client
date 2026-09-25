import { intervalToDuration, isAfter, isValid, parseISO } from 'date-fns'

export function residenceDuration(
  start: string,
  electionDate: string,
): string | null {
  const from = parseISO(start)
  const to = parseISO(electionDate)

  if (!isValid(from) || !isValid(to) || isAfter(from, to)) return null

  const duration = intervalToDuration({ start: from, end: to })

  return `${duration.years ?? 0} AÑOS, ${duration.months ?? 0} MESES, ${duration.days ?? 0} DÍAS`
}
