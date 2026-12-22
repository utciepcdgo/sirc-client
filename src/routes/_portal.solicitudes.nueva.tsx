import { Link, Navigate, createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { ArrowLeftIcon } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { ApplicationCreateForm } from '#/features/sirc/components/applications/application-create-form'
import { sircContextQueryOptions } from '#/features/sirc/api/context.api'

export const Route = createFileRoute('/_portal/solicitudes/nueva')({
  head: () => ({
    meta: [{ title: 'Nueva solicitud · SIRC' }],
  }),
  component: NewApplicationPage,
})

function NewApplicationPage() {
  const { user } = Route.useRouteContext()
  const { data: sircContext } = useSuspenseQuery({
    ...sircContextQueryOptions(),
    refetchOnWindowFocus: 'always',
  })
  const mayCreate =
    user.roles.includes('admin') ||
    user.permissions.includes('sirc-candidacy-create')

  if (!mayCreate) return <Navigate to="/solicitudes" replace />

  return (
    <div className="content-stack">
      <Button
        variant="ghost"
        className="w-fit"
        render={<Link to="/solicitudes" preload="intent" />}
        nativeButton={false}
      >
        <ArrowLeftIcon data-icon="inline-start" />
        Volver a solicitudes
      </Button>

      <header>
        <h1 className="display-title">Nueva solicitud</h1>
      </header>

      <ApplicationCreateForm context={sircContext} />
    </div>
  )
}
