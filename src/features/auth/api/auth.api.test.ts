import { beforeEach, describe, expect, it, vi } from 'vitest'

import { login } from '#/features/auth/api/auth.api'
import { prepareLoginPayload } from '#/features/auth/schemas/auth.schemas'

const { apiRequest } = vi.hoisted(() => ({ apiRequest: vi.fn() }))

vi.mock('#/features/sirc/api/client', () => ({ apiRequest }))

const credentials = {
  email: 'registro@example.invalid',
  password: 'contraseña-de-prueba',
  remember: true,
}

describe('Turnstile en el inicio de sesión', () => {
  beforeEach(() => {
    apiRequest.mockResolvedValue({ success: true })
  })

  it('envía el token con el nombre que exige la API y conserva CSRF', async () => {
    const payload = prepareLoginPayload(credentials, {
      required: true,
      token: 'token-de-prueba',
    })

    if (!payload) throw new Error('No se preparó el inicio de sesión.')
    await login(payload)

    expect(apiRequest).toHaveBeenCalledWith('/api/auth/login', {
      method: 'POST',
      body: { ...credentials, cf_turnstile_response: 'token-de-prueba' },
      csrf: 'refresh',
    })
  })

  it('no prepara credenciales sin token cuando se exige la verificación', () => {
    expect(
      prepareLoginPayload(credentials, { required: true, token: null }),
    ).toBeNull()
  })

  it('omite el campo en desarrollo si no se configuró Turnstile', () => {
    const payload = prepareLoginPayload(credentials, {
      required: false,
      token: null,
    })

    expect(payload).toStrictEqual(credentials)
  })
})
