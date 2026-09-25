import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeftIcon,
  CalendarClockIcon,
  Building2Icon,
  FolderOpenIcon,
  GitCompareArrowsIcon,
  HandshakeIcon,
  LockKeyholeIcon,
  PlusIcon,
  UserRoundIcon,
} from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { Dialog, DialogContent } from '#/components/ui/dialog'
import {
  Empty,
  EmptyDescription,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import { ApplicationCandidacyManager } from '#/features/sirc/components/applications/application-candidacy-manager'
import { ApplicationCompliancePanel } from '#/features/sirc/components/applications/application-compliance-panel'
import { ApplicationMemberEditor } from '#/features/sirc/components/applications/application-member-editor'
import { ApplicationSubmissionPanel } from '#/features/sirc/components/applications/application-submission-panel'
import { ApplicationStatusBadge } from '#/features/sirc/lib/application-status'
// import { officeLabel } from '#/features/sirc/lib/candidacy-slots'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircContext } from '#/features/sirc/types/context.types'

type Registration = ApplicationDraft['registrations'][number]

const OFFICE_ORDER = [
  'governor',
  'local_deputy',
  'municipal_president',
  'municipal_syndic',
  'municipal_councilor',
]

function officeOrderIndex(officeType: string): number {
  const index = OFFICE_ORDER.indexOf(officeType)
  return index === -1 ? OFFICE_ORDER.length : index
}

/** Group registrations by office/election type so the type is named once per
 * group instead of repeated on every row. */
function groupRegistrationsByOffice(
  registrations: Registration[],
): Array<{ officeType: string; items: Registration[] }> {
  const groups = new Map<string, Registration[]>()
  for (const registration of registrations) {
    const items = groups.get(registration.office_type) ?? []
    items.push(registration)
    groups.set(registration.office_type, items)
  }
  return [...groups.entries()]
    .map(([officeType, items]) => ({ officeType, items }))
    .sort(
      (left, right) =>
        officeOrderIndex(left.officeType) - officeOrderIndex(right.officeType),
    )
}

export function ApplicationDraftOverview({
  application,
  context,
}: {
  application: ApplicationDraft
  context: SircContext
}) {
  const [isAddingCandidacy, setIsAddingCandidacy] = useState(false)
  const process = context.processes.find(
    (item) => item.id === application.electoral_process_id,
  )
  const actorName = registrationActorName(application, context)
  const registrationGroups = groupRegistrationsByOffice(
    application.registrations,
  )
  const substitutionRegistration = application.registrations.find(
    (registration) => registration.registration_type === 'substitution',
  )
  const isSubstitution = substitutionRegistration !== undefined
  const canEdit =
    application.status === 'draft' &&
    process !== undefined &&
    ['configured', 'open'].includes(process.status)

  return (
    <div className="content-stack">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 space-y-1.5">
          {process ? (
            <p className="truncate text-xs font-medium text-muted-foreground">
              {process.name}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="display-title">{actorName}</h1>
            <ApplicationStatusBadge status={application.status} />
            {isSubstitution ? (
              <Badge variant="warning">
                <GitCompareArrowsIcon aria-hidden="true" />
                Sustitución
              </Badge>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            {`${
              application.folio
                ? `Folio ${application.folio}`
                : `N.º ${application.id}`
            } · versión ${application.lock_version} · Actualizado ${formatDateTime(application.updated_at)}`}
          </p>
        </div>
        <Button
          variant="outline"
          render={<Link to="/solicitudes" preload="intent" />}
          nativeButton={false}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Volver
        </Button>
      </header>

      {substitutionRegistration ? (
        <Alert className="border-warning/30 bg-warning/10">
          <GitCompareArrowsIcon aria-hidden="true" />
          <AlertTitle>Solicitud de sustitución</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>
              Incluye únicamente la candidatura de reemplazo. El registro
              anterior conserva su vigencia hasta la aprobación del IEPC.
            </span>
            {substitutionRegistration.supersedes ? (
              <Button
                size="sm"
                variant="outline"
                render={
                  <Link
                    to="/solicitudes/$applicationId/candidaturas/$registrationId"
                    params={{
                      applicationId: String(
                        substitutionRegistration.supersedes
                          .registration_application_id,
                      ),
                      registrationId: String(
                        substitutionRegistration.supersedes.id,
                      ),
                    }}
                    preload="intent"
                  />
                }
                nativeButton={false}
              >
                Consultar registro anterior
              </Button>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : (
        <RegistrationSubjectAlert application={application} />
      )}

      <ApplicationStageAlert
        applicationStatus={application.status}
        processStatus={process?.status}
      />

      <Dialog
        open={isAddingCandidacy}
        onOpenChange={(open) => {
          if (!open) setIsAddingCandidacy(false)
        }}
      >
        <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          {process ? (
            <ApplicationCandidacyManager
              application={application}
              process={process}
              onCancel={() => setIsAddingCandidacy(false)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base">Candidaturas</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  {application.registrations.length}{' '}
                  {application.registrations.length === 1
                    ? 'registro integrado'
                    : 'registros integrados'}
                </p>
              </div>
              {canEdit &&
              !isSubstitution &&
              application.registrations.length > 0 ? (
                <Button size="sm" onClick={() => setIsAddingCandidacy(true)}>
                  <PlusIcon data-icon="inline-start" />
                  Agregar
                </Button>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="px-0">
            {application.registrations.length === 0 ? (
              <Empty className="border-0 py-12">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <FolderOpenIcon />
                  </EmptyMedia>
                  <EmptyTitle>Sin candidaturas</EmptyTitle>
                  <EmptyDescription>
                    Esta solicitud todavía no contiene candidaturas.
                  </EmptyDescription>
                </EmptyHeader>
                {canEdit && !isSubstitution ? (
                  <EmptyContent>
                    <Button onClick={() => setIsAddingCandidacy(true)}>
                      <PlusIcon data-icon="inline-start" />
                      Agregar candidatura
                    </Button>
                  </EmptyContent>
                ) : null}
              </Empty>
            ) : process ? (
              <div>
                {registrationGroups.map((group) => (
                  <section key={group.officeType}>
                    {/* <div className="flex items-center justify-between gap-3 bg-muted/40 px-5 py-2">
                      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        {officeLabel(group.officeType)}
                      </h3>
                      {registrationGroups.length > 1 ? (
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {group.items.length}
                        </span>
                      ) : null}
                    </div> */}
                    <div className="divide-y">
                      {group.items.map((registration) => (
                        <ApplicationMemberEditor
                          key={registration.id}
                          application={application}
                          registration={registration}
                          process={process}
                          canEdit={canEdit}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <aside className="flex flex-col gap-4">
          <ApplicationCompliancePanel applicationId={application.id} />

          <ApplicationSubmissionPanel
            application={application}
            process={process}
            canEdit={canEdit}
            actorName={actorName}
          />
        </aside>
      </div>
    </div>
  )
}

function RegistrationSubjectAlert({
  application,
}: {
  application: ApplicationDraft
}) {
  if (application.alliance_id !== null) {
    const isCommonCandidacy = application.alliance?.type === 'common_candidacy'

    return (
      <Alert className="border-information/30 bg-information/10">
        <HandshakeIcon aria-hidden="true" />
        <AlertTitle>
          Solicitud compartida de{' '}
          {isCommonCandidacy ? 'candidatura común' : 'coalición'}
        </AlertTitle>
        <AlertDescription>
          Admite los cargos y caracteres asignados al partido en el siglado
          aprobado.
        </AlertDescription>
      </Alert>
    )
  }

  if (application.political_party_id !== null) {
    return (
      <Alert className="border-information/30 bg-information/10">
        <Building2Icon aria-hidden="true" />
        <AlertTitle>Solicitud de partido político</AlertTitle>
        <AlertDescription>
          Sólo admite espacios de participación directa. Los espacios cubiertos
          por un convenio se capturan desde la solicitud compartida
          correspondiente.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert className="border-information/30 bg-information/10">
      <UserRoundIcon aria-hidden="true" />
      <AlertTitle>Solicitud de candidatura independiente</AlertTitle>
      <AlertDescription>
        Se limita a la demarcación autorizada.
      </AlertDescription>
    </Alert>
  )
}

function ApplicationStageAlert({
  applicationStatus,
  processStatus,
}: {
  applicationStatus: string
  processStatus?: string
}) {
  if (applicationStatus !== 'draft') {
    return (
      <Alert>
        <LockKeyholeIcon aria-hidden="true" />
        <AlertTitle>Solicitud cerrada para captura</AlertTitle>
        <AlertDescription>
          La solicitud ya no admite cambios en sus candidaturas.
        </AlertDescription>
      </Alert>
    )
  }

  if (processStatus === 'configured') {
    return (
      <Alert>
        <CalendarClockIcon aria-hidden="true" />
        <AlertTitle>Captura preparatoria habilitada</AlertTitle>
        <AlertDescription>
          Permite capturar candidaturas. La presentación está pendiente de
          apertura.
        </AlertDescription>
      </Alert>
    )
  }

  if (processStatus === 'open') {
    return (
      <Alert>
        <CalendarClockIcon aria-hidden="true" />
        <AlertTitle>Periodo de registro abierto</AlertTitle>
        <AlertDescription>
          Permite capturar candidaturas y preparar la solicitud para su
          presentación.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert>
      <LockKeyholeIcon aria-hidden="true" />
      <AlertTitle>Captura no disponible</AlertTitle>
      <AlertDescription>
        El estado actual del proceso no permite agregar candidaturas.
      </AlertDescription>
    </Alert>
  )
}

function registrationActorName(
  application: ApplicationDraft,
  context: SircContext,
): string {
  const process = context.processes.find(
    (item) => item.id === application.electoral_process_id,
  )

  if (application.political_party_id !== null) {
    return (
      process?.political_parties.find(
        (item) => item.id === application.political_party_id,
      )?.name ?? `Partido político #${application.political_party_id}`
    )
  }

  if (application.alliance_id !== null) {
    return (
      application.alliance?.name ??
      process?.nomination_assignments.find(
        (item) => item.alliance_id === application.alliance_id,
      )?.alliance_name ??
      `Convenio #${application.alliance_id}`
    )
  }

  return (
    process?.independent_applicants.find(
      (item) => item.id === application.independent_applicant_id,
    )?.applicant_name ??
    `Candidatura independiente #${application.independent_applicant_id}`
  )
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}
