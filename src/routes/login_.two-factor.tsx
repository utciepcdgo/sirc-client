import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { AuthStage } from '#/features/auth/components/auth-stage'
import { TwoFactorForm } from '#/features/auth/components/two-factor-form'

const twoFactorSearchSchema = z.object({
  redirect: z.string().optional().catch('/'),
})

export const Route = createFileRoute('/login_/two-factor')({
  ssr: false,
  validateSearch: twoFactorSearchSchema,
  head: () => ({
    meta: [{ title: 'Verificación en dos pasos · SIRC' }],
  }),
  component: TwoFactorPage,
})

function TwoFactorPage() {
  const search = Route.useSearch()
  const redirectTo =
    search.redirect?.startsWith('/') && !search.redirect.startsWith('//')
      ? search.redirect
      : '/'

  return (
    <AuthStage>
      <TwoFactorForm redirectTo={redirectTo} />
    </AuthStage>
  )
}
