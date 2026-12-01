import { isValid, parseISO } from 'date-fns'

export const identityStepFields = [
  [
    'paternalSurname',
    'maternalSurname',
    'givenNames',
    'occupation',
    'curp',
    'sex',
  ],
  ['electorKey', 'voterCic', 'voterOcr', 'voterSection', 'voterIssueYear'],
  ['birthCountryId', 'birthStateName', 'birthMunicipalityName', 'birthDate'],
] as const

export type IdentityField = (typeof identityStepFields)[number][number]
type IdentityValues = Record<IdentityField, string>

const required: Partial<Record<IdentityField, string>> = {
  paternalSurname: 'Primer apellido',
  givenNames: 'Nombre(s)',
  occupation: 'Ocupación',
  curp: 'CURP',
  sex: 'Sexo',
  electorKey: 'Clave de elector',
  birthCountryId: 'País de nacimiento',
  birthStateName: 'Estado de nacimiento',
  birthMunicipalityName: 'Municipio de nacimiento',
  birthDate: 'Fecha de nacimiento',
}

export function identityStepErrors(
  values: IdentityValues,
  step: number,
  today: string,
) {
  const errors: Partial<Record<IdentityField, string>> = {}
  for (const field of identityStepFields[step] ?? []) {
    const value = values[field].trim()
    if (required[field] && !value) {
      errors[field] = `${required[field]}: dato obligatorio.`
      continue
    }
    if (!value) continue
    if (
      field === 'curp' &&
      !/^[A-Z][AEIOU][A-Z]{2}[0-9]{6}[HMX][A-Z]{5}[A-Z0-9][0-9]$/i.test(value)
    ) {
      errors[field] =
        'La CURP debe tener una estructura válida de 18 caracteres.'
    } else if (field === 'electorKey' && !/^[A-Z0-9]{18}$/i.test(value)) {
      errors[field] = 'La clave de elector debe contener 18 letras o números.'
    } else if (field === 'voterCic' && !/^\d{9}$/.test(value)) {
      errors[field] = 'El CIC debe contener 9 dígitos.'
    } else if (field === 'voterOcr' && !/^\d{12,13}$/.test(value)) {
      errors[field] = 'El OCR debe contener 12 o 13 dígitos.'
    } else if (field === 'voterSection' && !/^\d{4}$/.test(value)) {
      errors[field] = 'La sección debe contener 4 dígitos.'
    } else if (
      field === 'voterIssueYear' &&
      (!/^\d{4}$/.test(value) ||
        Number(value) < 1991 ||
        Number(value) > Number(today.slice(0, 4)))
    ) {
      errors[field] = 'El año de emisión debe estar entre 1991 y el año actual.'
    } else if (
      field === 'sex' &&
      !['female', 'male', 'non_binary'].includes(value)
    ) {
      errors[field] = 'Sexo: selección no válida.'
    } else if (
      field === 'birthCountryId' &&
      (!/^\d+$/.test(value) || Number(value) <= 0)
    ) {
      errors[field] = 'País de nacimiento: selección no válida.'
    } else if (
      field === 'birthDate' &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !isValid(parseISO(value)))
    ) {
      errors[field] = 'La fecha de nacimiento no es válida.'
    } else if (field === 'birthDate' && value >= today) {
      errors[field] = 'La fecha de nacimiento debe ser anterior a hoy.'
    }
  }
  return errors
}
