import { createFileRoute, isRedirect, redirect } from '@tanstack/react-router'

import { authMeQueryOptions } from '#/features/auth/api/auth.api'
import { PortalShell } from '#/features/sirc/components/shell/portal-shell'
import { ApiError } from '#/features/sirc/api/client'
import { sircContextQueryOptions } from '#/features/sirc/api/context.api'

export const Route = createFileRoute('/_portal')({
  ssr: false,
  beforeLoad: async ({ context, location }) => {
    try {
      const user =
        await context.queryClient.ensureQueryData(authMeQueryOptions())

      const mayAccess =
        user.roles.includes('admin') || user.permissions.includes('sirc-access')

      if (!mayAccess) throw redirect({ to: '/sin-acceso' })

      const sircContext = await context.queryClient.ensureQueryData(
        sircContextQueryOptions(),
      )

      return { user, sircContext }
    } catch (error) {
      if (isRedirect(error)) throw error

      if (error instanceof ApiError && error.status === 401) {
        throw redirect({
          to: '/login',
          search: { redirect: location.href },
        })
      }

      if (error instanceof ApiError && error.status === 403) {
        throw redirect({ to: '/sin-acceso' })
      }

      throw error
    }
  },
  component: PortalLayout,
})

function PortalLayout() {
  const { user, sircContext } = Route.useRouteContext()
  return <PortalShell user={user} context={sircContext} />
}
