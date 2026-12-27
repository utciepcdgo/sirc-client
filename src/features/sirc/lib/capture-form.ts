import { ZodError } from 'zod'

import { ApiError } from '#/features/sirc/api/client'

/** Paso del formulario en el que se captura cada dato. */
export const captureFieldSteps = {
  paternalSurname: 0,
  maternalSurname: 0,
  givenNames: 0,
  occupation: 0,
  curp: 0,
  sex: 0,
  electorKey: 1,
  voterCic: 1,
  voterOcr: 1,
  voterSection: 1,
  voterIssueYear: 1,
  birthCountryId: 2,
  birthStateName: 2,
  birthMunicipalityName: 2,
  birthDate: 2,
  addressStateName: 3,
  addressMunicipalityId: 3,
  addressMunicipalityName: 3,
  addressStreet: 3,
  addressNeighborhood: 3,
  addressExteriorNumber: 3,
  addressInteriorNumber: 3,
  residenceStartedOn: 3,
  measureId: 4,
  genderId: 4,
  ballotNickname: 4,
  seeksConsecutiveElection: 4,
  previousElectionPeriod: 4,
} as const

export type CaptureField = keyof typeof captureFieldSteps
type CaptureValues = Partial<Record<CaptureField, string | boolean>>

const apiFields: Record<string, CaptureField> = {
  given_names: 'givenNames',
  paternal_surname: 'paternalSurname',
  maternal_surname: 'maternalSurname',
  occupation: 'occupation',
  curp: 'curp',
  parity_gender: 'sex',
  elector_key: 'electorKey',
  voter_cic: 'voterCic',
  voter_ocr: 'voterOcr',
  voter_section: 'voterSection',
  voter_issue_year: 'voterIssueYear',
  birth_country_id: 'birthCountryId',
  birth_state_name: 'birthStateName',
  birth_municipality_name: 'birthMunicipalityName',
  birth_date: 'birthDate',
  address_state_name: 'addressStateName',
  address_municipality_id: 'addressMunicipalityName',
  address_municipality_name: 'addressMunicipalityName',
  address_street: 'addressStreet',
  address_neighborhood: 'addressNeighborhood',
  address_exterior_number: 'addressExteriorNumber',
  address_interior_number: 'addressInteriorNumber',
  residence_started_on: 'residenceStartedOn',
  claimed_affirmative_action_category_id: 'measureId',
  affirmative_action_category_id: 'measureId',
  gender_id: 'genderId',
  ballot_nickname: 'ballotNickname',
  seeks_consecutive_election: 'seeksConsecutiveElection',
  period: 'previousElectionPeriod',
}

/**
 * Error de la API junto con el valor rechazado. El mensaje deja de aplicar en
 * cuanto el valor del campo es distinto.
 */
export type ServerFieldErrors = Partial<
  Record<CaptureField, { message: string; value: string | boolean | undefined }>
>

export function serverFieldErrors(
  error: unknown,
  values: CaptureValues,
  ownActionIndex = 0,
): ServerFieldErrors {
  const entries: Array<[string, string | undefined]> =
    error instanceof ApiError
      ? Object.entries(error.validationErrors).map(([path, messages]) => [
          path,
          messages.at(0),
        ])
      : error instanceof ZodError
        ? error.issues.map((issue) => [
            issue.path.join('.'),
            'El dato no tiene un formato válido.',
          ])
        : []

  const result: ServerFieldErrors = {}
  for (const [path, message] of entries) {
    // Las medidas ajenas al formulario viajan en el mismo arreglo.
    const actionIndex = /affirmative_actions\.(\d+)\./.exec(path)?.[1]
    if (actionIndex && Number(actionIndex) !== ownActionIndex) continue

    const key = path.split('.').at(-1) ?? ''
    if (!message || !Object.hasOwn(apiFields, key)) continue
    const field = apiFields[key]
    result[field] ??= { message, value: values[field] }
  }
  return result
}

export function firstErrorStep(errors: ServerFieldErrors): number | null {
  const steps = (Object.keys(errors) as CaptureField[]).map(
    (field) => captureFieldSteps[field],
  )
  return steps.length ? Math.min(...steps) : null
}

type FieldLike = {
  name: string
  state: { value: unknown; meta: { errors: unknown[] } }
}

export function fieldErrorMessage(
  field: FieldLike,
  serverErrors: ServerFieldErrors,
): string | undefined {
  const [error] = field.state.meta.errors
  if (error) return String(error)
  const rejected = serverErrors[field.name as CaptureField]
  return rejected && rejected.value === field.state.value
    ? rejected.message
    : undefined
}

export const fieldErrorId = (name: string) => `${name}-error`
export const fieldDescriptionId = (name: string) => `${name}-description`

export function fieldAria(
  name: string,
  error: string | undefined,
  hasDescription = false,
) {
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby':
      [
        hasDescription ? fieldDescriptionId(name) : null,
        error ? fieldErrorId(name) : null,
      ]
        .filter(Boolean)
        .join(' ') || undefined,
  }
}

export function hasUnsavedChanges<T extends object>(
  saved: T,
  current: T,
): boolean {
  return (Object.keys(current) as Array<keyof T>).some(
    (key) => current[key] !== saved[key],
  )
}

/** Los errores de formato de Zod no son legibles; se muestran en cada campo. */
export function requestErrorMessage(error: unknown): unknown {
  return error instanceof ZodError
    ? new Error('Hay datos con un formato no válido.')
    : error
}

/**
 * Valores que la API ya tiene después de guardar un paso: la identidad (pasos
 * 1 a 3) viaja siempre que esté completa; residencia y candidatura, solo desde
 * su paso.
 */
export function mergeSavedValues<T extends Record<CaptureField, unknown>>(
  saved: T,
  submitted: T,
  step: number,
  identitySaved: boolean,
): T {
  const merged = { ...saved }
  for (const field of Object.keys(captureFieldSteps) as CaptureField[]) {
    const fieldStep = captureFieldSteps[field]
    const wasSaved =
      field === 'occupation' ||
      field === 'seeksConsecutiveElection' ||
      field === 'previousElectionPeriod' ||
      (field === 'ballotNickname' && step >= 3) ||
      (fieldStep <= 2 ? identitySaved : fieldStep <= step)
    if (wasSaved) merged[field] = submitted[field]
  }
  return merged
}

/** Lleva el foco al primer campo visible con error o, si no hay, muestra el aviso general. */
export function focusFirstError(form: HTMLElement | null) {
  const invalid = Array.from(
    form?.querySelectorAll<HTMLElement>('[aria-invalid="true"]') ?? [],
  ).find((element) => !element.closest('[hidden]'))
  if (invalid) invalid.focus()
  else
    form
      ?.querySelector('[data-slot="alert"]')
      ?.scrollIntoView({ block: 'nearest' })
}
