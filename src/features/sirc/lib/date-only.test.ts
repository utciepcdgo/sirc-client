import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  formatDateOnly,
  normalizeDateOnly,
  residenceDateInputSchema,
} from './date-only'
import { applicationDraftUpdateSchema } from '../schemas/application-editor.schemas'

describe('residence calendar dates', () => {
  it.each([
    ['2020-03-17', '2020-03-17'],
    ['2020-03-17T00:00:00.000000Z', '2020-03-17'],
    ['2020-03-17T23:00:00-06:00', '2020-03-17'],
    ['2020-03-17T00:00:00+14:00', '2020-03-17'],
    [' 2020-03-17 ', '2020-03-17'],
    ['2020-02-29T00:00:00.000Z', '2020-02-29'],
  ])('normalizes %s without changing the day', (input, expected) => {
    expect(normalizeDateOnly(input)).toBe(expected)
    expect(residenceDateInputSchema.parse(input)).toBe(expected)
  })

  it.each(['', '2023-02-29', '2020-13-01', '17/03/2020', '2020-03-17TINVALID'])(
    'rejects invalid date %s',
    (value) => {
      expect(residenceDateInputSchema.safeParse(value).success).toBe(false)
    },
  )

  it.each([null, undefined])(
    'preserves missing optional dates: %s',
    (value) => {
      expect(residenceDateInputSchema.parse(value)).toBe(value)
    },
  )

  it('serializes an unchanged date loaded from the API in the draft patch', () => {
    const result = applicationDraftUpdateSchema.parse({
      lock_version: 2,
      registrations: [
        {
          id: 1,
          election_id: 1,
          registration_modality: 'legislative_district_formula',
          office_type: 'local_deputy',
          members: [
            {
              id: 1,
              candidate_person_id: 1,
              role: 'primary',
              details: { residence_started_on: '2020-03-17T00:00:00.000000Z' },
            },
          ],
        },
      ],
    })
    expect(
      result.registrations?.[0].members?.[0].details?.residence_started_on,
    ).toBe('2020-03-17')
  })
})

describe('fecha de la jornada electoral', () => {
  afterEach(() => vi.unstubAllEnvs())

  it.each(['2027-06-06', '2027-06-06T00:00:00.000000Z'])(
    'muestra el mismo día al oeste y al este de UTC: %s',
    (value) => {
      for (const timeZone of ['America/Mexico_City', 'UTC', 'Asia/Tokyo']) {
        vi.stubEnv('TZ', timeZone)
        expect(formatDateOnly(value)).toBe('6 de junio de 2027')
      }
    },
  )

  it('conserva un valor que no es una fecha', () => {
    expect(formatDateOnly('sin fecha')).toBe('sin fecha')
  })
})
