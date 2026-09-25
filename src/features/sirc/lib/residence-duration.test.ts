import { describe, expect, it } from 'vitest'

import { residenceDuration } from '#/features/sirc/lib/residence-duration'

describe('residenceDuration', () => {
  it('returns no value until both dates are valid', () => {
    expect(residenceDuration('', '2027-06-06')).toBeNull()
    expect(residenceDuration('fecha-invalida', '2027-06-06')).toBeNull()
    expect(residenceDuration('2020-01-01', 'fecha-invalida')).toBeNull()
  })

  it('rejects a residence date after the election', () => {
    expect(residenceDuration('2028-01-01', '2027-06-06')).toBeNull()
  })

  it('calculates complete calendar years, months and days', () => {
    expect(residenceDuration('2020-01-15', '2027-06-06')).toBe(
      '7 AÑOS, 4 MESES, 22 DÍAS',
    )
  })
})
