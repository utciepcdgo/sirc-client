import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, notFound } from '@tanstack/react-router'

import { applicationDraftQueryOptions } from '#/features/sirc/api/applications.api'
import { sircContextQueryOptions } from '#/features/sirc/api/context.api'
import { ApplicationDraftOverview } from '#/features/sirc/components/applications/application-draft-overview'

export const Route = createFileRoute('/_portal/solicitudes/$applicationId')({
  loader: ({ context, params }) => {
    const applicationId = Number(params.applicationId)

    if (!Number.isInteger(applicationId) || applicationId < 1) {
      throw notFound()
    }

    return context.queryClient.ensureQueryData(
      applicationDraftQueryOptions(applicationId),
    )
  },
  head: ({ params }) => ({
    meta: [{ title: `Solicitud ${params.applicationId} · SIRC` }],
  }),
  component: ApplicationDraftPage,
})

function ApplicationDraftPage() {
  const { applicationId } = Route.useParams()
  const { user } = Route.useRouteContext()
  const { data: sircContext } = useSuspenseQuery({
    ...sircContextQueryOptions(),
    refetchOnWindowFocus: 'always',
  })
  const application = useSuspenseQuery(
    applicationDraftQueryOptions(Number(applicationId)),
  ).data

  return (
    <ApplicationDraftOverview
      application={application}
      context={sircContext}
      user={user}
    />
  )
}
