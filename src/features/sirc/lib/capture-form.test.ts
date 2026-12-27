import { describe, expect, it } from 'vitest'
import type { ZodError } from 'zod'
import { z } from 'zod'

import { ApiError } from '#/features/sirc/api/client'
import {
  captureFieldSteps,
  fieldAria,
  fieldErrorMessage,
  firstErrorStep,
  hasUnsavedChanges,
  mergeSavedValues,
  requestErrorMessage,
  serverFieldErrors,
} from './capture-form'
import type { CaptureField } from './capture-form'

const rejected = (validationErrors: Record<string, string[]>) =>
  new ApiError('Los datos no son válidos.', { status: 422, validationErrors })

const field = (name: string, value: unknown, errors: unknown[] = []) => ({
  name,
  state: { value, meta: { errors } },
})

describe('errores de la API en la captura', () => {
  it.each(['curp', 'registrations.0.members.0.person.curp'])(
    'asigna %s al campo y al paso correspondientes',
    (path) => {
      const errors = serverFieldErrors(
        rejected({ [path]: ['La CURP ya está registrada.'] }),
        { curp: 'ANTERIOR' },
      )
      expect(errors).toEqual({
        curp: { message: 'La CURP ya está registrada.', value: 'ANTERIOR' },
      })
      expect(firstErrorStep(errors)).toBe(0)
    },
  )

  it('elige el primer paso con error y omite rutas sin campo', () => {
    const errors = serverFieldErrors(
      rejected({
        lock_version: ['El borrador cambió.'],
        'registrations.0.members.0.details.address_street': ['Falta la calle.'],
        'registrations.0.members.0.person.elector_key': ['Clave repetida.'],
        'registrations.0.members.0.person.toString': ['Sin campo.'],
      }),
      {},
    )
    expect(Object.keys(errors).sort()).toEqual(['addressStreet', 'electorKey'])
    expect(firstErrorStep(errors)).toBe(1)
    expect(firstErrorStep({})).toBeNull()
  })

  it('solo atribuye al formulario los errores de su propia medida', () => {
    const error = rejected({
      'registrations.0.members.0.affirmative_actions.0.gender_id': ['Falta.'],
    })
    expect(serverFieldErrors(error, {}, 1)).toEqual({})
    expect(serverFieldErrors(error, {}, 0)).toHaveProperty('genderId')
  })

  it('convierte los errores de formato de Zod en mensajes legibles', () => {
    const result = z
      .object({ curp: z.string().min(18) })
      .safeParse({ curp: 'X' })
    const error = result.error as ZodError
    expect(serverFieldErrors(error, { curp: 'X' })).toHaveProperty('curp')
    expect((requestErrorMessage(error) as Error).message).toBe(
      'Hay datos con un formato no válido.',
    )
  })

  it('retira el mensaje cuando cambia el valor rechazado', () => {
    const errors = { curp: { message: 'Repetida.', value: 'A' } }
    expect(fieldErrorMessage(field('curp', 'A'), errors)).toBe('Repetida.')
    expect(fieldErrorMessage(field('curp', 'B'), errors)).toBeUndefined()
    expect(fieldErrorMessage(field('curp', 'A', ['Local.']), errors)).toBe(
      'Local.',
    )
  })

  it('asocia la descripción y el error con el campo', () => {
    expect(fieldAria('curp', 'Error', true)).toEqual({
      'aria-invalid': true,
      'aria-describedby': 'curp-description curp-error',
    })
    expect(fieldAria('curp', undefined)).toEqual({
      'aria-invalid': undefined,
      'aria-describedby': undefined,
    })
  })
})

describe('cambios sin guardar', () => {
  const values = (value: string) =>
    Object.fromEntries(
      Object.keys(captureFieldSteps).map((name) => [name, value]),
    ) as Record<CaptureField, string>

  it('compara con lo último que se guardó', () => {
    expect(hasUnsavedChanges(values('a'), values('a'))).toBe(false)
    expect(hasUnsavedChanges(values('a'), { ...values('a'), curp: 'b' })).toBe(
      true,
    )
  })

  it('conserva como pendientes los pasos que la petición no incluye', () => {
    const saved = mergeSavedValues(values('a'), values('b'), 0, true)
    expect(saved).toMatchObject({
      curp: 'b',
      occupation: 'b',
      addressStreet: 'a',
      ballotNickname: 'a',
      measureId: 'a',
    })
    expect(mergeSavedValues(values('a'), values('b'), 4, true)).toEqual(
      values('b'),
    )
  })

  it('no da por guardada una identidad incompleta', () => {
    const saved = mergeSavedValues(values('a'), values('b'), 3, false)
    expect(saved).toMatchObject({
      curp: 'a',
      occupation: 'b',
      addressStreet: 'b',
      measureId: 'a',
    })
  })
})
