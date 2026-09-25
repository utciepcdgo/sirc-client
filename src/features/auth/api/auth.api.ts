import { queryOptions } from '@tanstack/react-query'

import {
  loginResponseSchema,
  meResponseSchema,
  twoFactorResponseSchema,
} from '#/features/auth/schemas/auth.schemas'
import type {
  AuthUser,
  LoginPayload,
  LoginResponse,
  TwoFactorPayload,
  TwoFactorResponse,
} from '#/features/auth/types/auth.types'
import { apiRequest } from '#/features/sirc/api/client'

export const authQueryKeys = {
  all: ['auth'] as const,
  me: () => [...authQueryKeys.all, 'me'] as const,
}

export const authMeQueryOptions = () =>
  queryOptions({
    queryKey: authQueryKeys.me(),
    queryFn: getMe,
    staleTime: 60_000,
    retry: false,
  })

export async function getMe(): Promise<AuthUser> {
  const response = await apiRequest<unknown>('/api/auth/me')
  return meResponseSchema.parse(response).data.user
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const response = await apiRequest<unknown>('/api/auth/login', {
    method: 'POST',
    body: payload,
    csrf: 'refresh',
  })

  return loginResponseSchema.parse(response)
}

export async function completeTwoFactor(
  payload: TwoFactorPayload,
): Promise<TwoFactorResponse> {
  const response = await apiRequest<unknown>('/api/auth/two-factor/challenge', {
    method: 'POST',
    body: payload,
  })

  return twoFactorResponseSchema.parse(response)
}

export function logout(): Promise<void> {
  return apiRequest('/api/auth/logout', {
    method: 'POST',
  })
}
