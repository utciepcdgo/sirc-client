import type { SircProcess } from '#/features/sirc/types/context.types'

type RegistrationWindow = {
  opensAt: number
  closesAt: number
  closed: boolean
}

type CountdownProcess = Pick<
  SircProcess,
  'registration_opens_at' | 'registration_closes_at' | 'status'
>

type RegistrationCountdownState =
  | { phase: 'closed' }
  | { phase: 'opening' | 'closing'; deadline: number; remainingMs: number }

function parseZonedDate(value: string) {
  return /T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? Date.parse(value) : NaN
}

export function registrationWindow(process: CountdownProcess) {
  if (process.status === 'draft') return null

  const opensAt = parseZonedDate(process.registration_opens_at)
  const closesAt = parseZonedDate(process.registration_closes_at)
  if (
    !Number.isFinite(opensAt) ||
    !Number.isFinite(closesAt) ||
    closesAt <= opensAt
  )
    return null

  return {
    opensAt,
    closesAt,
    closed: process.status === 'closed' || process.status === 'archived',
  }
}

export function registrationCountdown(
  window: RegistrationWindow,
  now: number,
): RegistrationCountdownState {
  if (window.closed || now >= window.closesAt) return { phase: 'closed' }

  const phase = now < window.opensAt ? 'opening' : 'closing'
  const deadline = phase === 'opening' ? window.opensAt : window.closesAt
  return { phase, deadline, remainingMs: deadline - now }
}

export function countdownParts(remainingMs: number) {
  const seconds = Math.max(0, Math.ceil(remainingMs / 1000))
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  }
}

export function formatRegistrationDeadline(deadline: number, timeZone: string) {
  try {
    return new Intl.DateTimeFormat('es-MX', {
      timeZone,
      dateStyle: 'medium',
      timeStyle: 'short',
      hourCycle: 'h23',
    }).format(deadline)
  } catch (error) {
    if (error instanceof RangeError) return null
    throw error
  }
}
