import { describe, expect, it } from 'vitest'

import { missingFieldMessage } from '#/features/sirc/lib/missing-field-message'

describe('mensaje de dato faltante', () => {
  it('nombra el dato con su artículo', () => {
    expect(missingFieldMessage('electorKey')).toBe('Falta la clave de elector.')
    expect(missingFieldMessage('addressExteriorNumber')).toBe(
      'Falta el número exterior.',
    )
  })

  it('usa un mensaje general cuando el dato no está registrado', () => {
    expect(missingFieldMessage('unknown')).toBe('Falta un dato obligatorio.')
  })
})
