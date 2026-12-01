import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, notFound } from '@tanstack/react-router'

import { registrationDossierQueryOptions } from '#/features/sirc/api/dossiers.api'
import { RegistrationDossierPage } from '#/features/sirc/components/dossiers/registration-dossier-page'

export const Route = createFileRoute(
  '/_portal/solicitudes/$applicationId_/candidaturas/$registrationId',
)({
  loader: async ({ context, params }) => {
    const applicationId = Number(params.applicationId)
    const registrationId = Number(params.registrationId)
    if (
      !Number.isInteger(applicationId) ||
      applicationId < 1 ||
      !Number.isInteger(registrationId) ||
      registrationId < 1
    ) {
      throw notFound()
    }

    const dossier = await context.queryClient.ensureQueryData(
      registrationDossierQueryOptions(applicationId, registrationId),
    )
    if (dossier.application.id !== applicationId) throw notFound()
    return dossier
  },
  head: ({ params }) => ({
    meta: [{ title: `Candidatura ${params.registrationId} · SIRC` }],
  }),
  component: RegistrationDossierRoute,
})

function RegistrationDossierRoute() {
  const { applicationId, registrationId } = Route.useParams()
  const dossier = useSuspenseQuery(
    registrationDossierQueryOptions(
      Number(applicationId),
      Number(registrationId),
    ),
  ).data

  return <RegistrationDossierPage dossier={dossier} />
}
