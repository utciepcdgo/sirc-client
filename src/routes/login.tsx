import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { AuthStage } from '#/features/auth/components/auth-stage'
import { LoginForm } from '#/features/auth/components/login-form'

const loginSearchSchema = z.object({
  redirect: z.string().optional().catch('/'),
})

export const Route = createFileRoute('/login')({
  ssr: false,
  validateSearch: loginSearchSchema,
  head: () => ({
    meta: [{ title: 'Iniciar sesión · SIRC' }],
  }),
  component: LoginPage,
})

function LoginPage() {
  const search = Route.useSearch()
  const redirectTo = sanitizeRedirect(search.redirect)

  return (
    <AuthStage>
      <LoginForm redirectTo={redirectTo} />
    </AuthStage>
  )
}

function sanitizeRedirect(value: string | undefined): string {
  return value?.startsWith('/') && !value.startsWith('//') ? value : '/'
}
