import { z } from 'zod'

export const authUserSchema = z
  .object({
    id: z.number(),
    name: z.string().default('Usuario'),
    email: z.string().email(),
    status: z.string().optional(),
    is_external: z.boolean().optional(),
    is_technician: z.boolean().optional(),
    roles: z.array(z.string()).default([]),
    permissions: z.array(z.string()).default([]),
    settings: z.record(z.string(), z.unknown()).optional(),
  })
  .passthrough()

export const meResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    user: authUserSchema,
  }),
})

export const loginPayloadSchema = z.object({
  email: z.string().trim().email('El correo electrónico no es válido.'),
  password: z.string().min(1, 'Falta la contraseña.'),
  remember: z.boolean(),
  cf_turnstile_response: z.string().min(1).max(2048).optional(),
})

export function prepareLoginPayload(
  credentials: Omit<
    z.input<typeof loginPayloadSchema>,
    'cf_turnstile_response'
  >,
  verification: { required: boolean; token: string | null },
) {
  if (verification.required && !verification.token) return null

  return loginPayloadSchema.parse({
    ...credentials,
    ...(verification.token
      ? { cf_turnstile_response: verification.token }
      : {}),
  })
}

export const loginResponseSchema = z
  .object({
    success: z.boolean().optional(),
    requires_two_factor: z.boolean().default(false),
    message: z.string().optional(),
    data: z
      .object({
        user: authUserSchema.optional(),
      })
      .optional(),
  })
  .passthrough()

export const twoFactorPayloadSchema = z.object({
  code: z
    .string()
    .trim()
    .min(6, 'El código de autenticación debe tener al menos 6 caracteres.')
    .max(32, 'El código no tiene un formato válido.'),
})

export const twoFactorResponseSchema = z
  .object({
    success: z.boolean().optional(),
    message: z.string().optional(),
  })
  .passthrough()
