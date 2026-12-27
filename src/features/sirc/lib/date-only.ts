import { isValid, parseISO } from 'date-fns'
import { z } from 'zod'

const dateSchema = z.iso.date()
const timestampSchema = z.iso.datetime({ offset: true, local: true })

/** Keep civil dates as written; do not shift them through the browser timezone. */
export function normalizeDateOnly(value: string): string {
  const trimmed = value.trim()
  if (dateSchema.safeParse(trimmed).success) return trimmed
  if (timestampSchema.safeParse(trimmed).success) {
    const date = trimmed.slice(0, 10)
    if (dateSchema.safeParse(date).success) return date
  }
  return trimmed
}

/** Muestra una fecha civil sin convertirla desde UTC a la zona del navegador. */
export function formatDateOnly(value: string): string {
  const date = parseISO(normalizeDateOnly(value))
  return isValid(date)
    ? new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' }).format(date)
    : value
}

export const residenceDateInputSchema = z.preprocess(
  (value) => (typeof value === 'string' ? normalizeDateOnly(value) : value),
  z.iso
    .date({
      error:
        'La fecha de inicio de residencia debe ser una fecha válida con formato AAAA-MM-DD.',
    })
    .nullable()
    .optional(),
)
