import { describe, expect, it } from 'vitest'
import { identityStepErrors } from './identity-step-validation'

const values = {
  paternalSurname: 'PÉREZ',
  maternalSurname: '',
  givenNames: 'MARÍA',
  occupation: 'DOCENTE',
  curp: 'PEPM900101MDGRRR01',
  sex: 'female',
  electorKey: 'PRPRMR90010110M100',
  voterCic: '',
  voterOcr: '',
  voterSection: '',
  voterIssueYear: '',
  birthCountryId: '1',
  birthStateName: 'DURANGO',
  birthMunicipalityName: 'DURANGO',
  birthDate: '1990-01-01',
}
const today = '2026-11-22'

describe('identity capture steps', () => {
  it.each([0, 1, 2])(
    'accepts complete step %s without optional identifiers',
    (step) => {
      expect(identityStepErrors(values, step, today)).toEqual({})
    },
  )

  it.each([
    ['paternalSurname', 0],
    ['givenNames', 0],
    ['occupation', 0],
    ['curp', 0],
    ['sex', 0],
    ['electorKey', 1],
    ['birthCountryId', 2],
    ['birthStateName', 2],
    ['birthMunicipalityName', 2],
    ['birthDate', 2],
  ] as const)('does not advance with empty %s', (field, step) => {
    expect(
      identityStepErrors({ ...values, [field]: '' }, step, today)[field],
    ).toBeTruthy()
  })

  it('does not require later-step fields to leave the first step', () => {
    expect(
      identityStepErrors(
        { ...values, electorKey: '', birthDate: '' },
        0,
        today,
      ),
    ).toEqual({})
  })

  it.each(['2027-02-29', '2026-11-22', '2027-01-01', '22/11/1990'])(
    'rejects invalid or future birth date %s',
    (birthDate) => {
      expect(
        identityStepErrors({ ...values, birthDate }, 2, today).birthDate,
      ).toBeTruthy()
    },
  )

  it('removes the error after correcting a field without losing other data', () => {
    const draft = { ...values, occupation: '' }
    expect(identityStepErrors(draft, 0, today).occupation).toBeTruthy()
    draft.occupation = 'DOCENTE'
    expect(identityStepErrors(draft, 0, today)).toEqual({})
    expect(draft.electorKey).toBe(values.electorKey)
  })

  it.each([
    ['curp', 0, 'INVALIDA'],
    ['electorKey', 1, '123'],
    ['voterCic', 1, '123'],
    ['voterOcr', 1, '123'],
    ['voterSection', 1, '12'],
    ['voterIssueYear', 1, '2027'],
  ] as const)('validates provided %s', (field, step, value) => {
    expect(
      identityStepErrors({ ...values, [field]: value }, step, today)[field],
    ).toBeTruthy()
  })
})
