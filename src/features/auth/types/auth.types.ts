import type { z } from 'zod'

import type {
  authUserSchema,
  loginPayloadSchema,
  loginResponseSchema,
  twoFactorPayloadSchema,
  twoFactorResponseSchema,
} from '#/features/auth/schemas/auth.schemas'

export type AuthUser = z.infer<typeof authUserSchema>
export type LoginPayload = z.infer<typeof loginPayloadSchema>
export type LoginResponse = z.infer<typeof loginResponseSchema>
export type TwoFactorPayload = z.infer<typeof twoFactorPayloadSchema>
export type TwoFactorResponse = z.infer<typeof twoFactorResponseSchema>
