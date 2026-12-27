import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeftIcon,
  CalendarClockIcon,
  Building2Icon,
  FolderOpenIcon,
  GitCompareArrowsIcon,
  HandshakeIcon,
  LockKeyholeIcon,
  FileSpreadsheetIcon,
  SendIcon,
  UserRoundIcon,
} from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '#/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import { ApplicationCandidacyManager } from '#/features/sirc/components/applications/application-candidacy-manager'
import { ApplicationCompliancePanel } from '#/features/sirc/components/applications/application-compliance-panel'
import { ApplicationCandidacyList } from '#/features/sirc/components/applications/application-candidacy-list'
import { ApplicationSubmissionPanel } from '#/features/sirc/components/applications/application-submission-panel'
import { applicationComplianceQueryOptions } from '#/features/sirc/api/applications.api'
import { applicationCaptureAccess } from '#/features/sirc/lib/application-capture-access'
import { captureProgress } from '#/features/sirc/lib/candidacy-capture'
import { ApplicationStatusBadge } from '#/features/sirc/lib/application-status'
import { ActorEmblems } from '#/features/sirc/components/shared/actor-emblems'
import { registrationActor } from '#/features/sirc/lib/registration-actor'
import {
  registrationRoleAccess,
  registrationTerritory,
} from '#/features/sirc/lib/candidacy-slots'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircContext } from '#/features/sirc/types/context.types'
import type { AuthUser } from '#/features/auth/types/auth.types'

export function ApplicationDraftOverview({
  application,
  context,
  user,
}: {
  application: ApplicationDraft
  context: SircContext
  user: Pick<AuthUser, 'roles' | 'permissions'>
}) {
  const [isAddingCandidacy, setIsAddingCandidacy] = useState(false)
  const process = context.processes.find(
    (item) => item.id === application.electoral_process_id,
  )
  const {
    alliance: access,
    hasDirectAccess,
    isSubstitution,
    canUseExceptionalWindow,
    canEdit,
  } = applicationCaptureAccess(application, process, user)
  const canAccessSharedDocuments =
    hasDirectAccess ||
    (application.channel === 'online' &&
      access?.canCaptureWholeApplication === true)
  const { data: compliance } = useQuery({
    ...applicationComplianceQueryOptions(application.id),
    enabled: canAccessSharedDocuments,
  })
  const actorName = registrationActorName(application, context)
  const visibleRegistrations = hasDirectAccess
    ? application.registrations
    : process
      ? application.registrations.filter((registration) =>
          registrationRoleAccess(application, registration, process).some(
            (item) => item.canCapture,
          ),
        )
      : []
  const substitutionRegistration = application.registrations.find(
    (registration) => registration.registration_type === 'substitution',
  )
  const isCorrection = substitutionRegistration?.is_data_correction === true
  const canRemoveRegistration =
    canEdit &&
    (user.roles.includes('admin') ||
      (user.permissions.includes('sirc-access') &&
        user.permissions.includes('sirc-candidacy-edit') &&
        (application.alliance_id === null ||
          user.permissions.includes('sirc-process-manage'))))
  const capture =
    application.alliance_id !== null && process
      ? captureProgress(application, process)
      : compliance?.capture
  const hasReceipt =
    application.status !== 'draft' &&
    Boolean(application.folio) &&
    canAccessSharedDocuments
  const canPresent =
    canEdit &&
    (user.roles.includes('admin') ||
      user.permissions.includes('sirc-candidacy-submit')) &&
    (access?.hasDelegation
      ? application.channel === 'online' && access.canSubmitWholeApplication
      : hasDirectAccess)
  const canEditSharedDocuments = canEdit && canAccessSharedDocuments
  const presentationLabel = hasReceipt
    ? 'Consultar comprobante'
    : !canPresent
      ? 'Documentos de la solicitud'
      : process?.status === 'open' ||
          (canUseExceptionalWindow && process?.status === 'closed')
        ? 'Presentar solicitud'
        : 'Preparar presentación'

  return (
    <div className="content-stack">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          {process && context.processes.length > 1 ? (
            <p className="truncate text-xs font-medium text-muted-foreground">
              {process.name}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <ActorEmblems actor={registrationActor(application, process)} />
            <h1 className="display-title">{actorName}</h1>
            <ApplicationStatusBadge status={application.status} />
            {isSubstitution ? (
              <Badge variant="warning">
                <GitCompareArrowsIcon aria-hidden="true" />
                {isCorrection ? 'Corrección de datos' : 'Sustitución'}
              </Badge>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            {`${
              application.folio
                ? `Folio ${application.folio}`
                : `N.º ${application.id}`
            } · Actualizado ${formatDateTime(application.updated_at)}`}
          </p>
          {capture ? (
            <p className="text-sm tabular-nums">
              {capture.captured_people} de {capture.expected_people}{' '}
              {capture.expected_people === 1
                ? 'integrante capturado'
                : 'integrantes capturados'}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            render={<Link to="/solicitudes" preload="intent" />}
            nativeButton={false}
          >
            <ArrowLeftIcon data-icon="inline-start" />
            Volver
          </Button>
          {canEditSharedDocuments || hasReceipt ? (
            <Dialog
              key={
                hasReceipt
                  ? 'receipt'
                  : canPresent
                    ? 'presentation'
                    : 'documents'
              }
            >
              <DialogTrigger render={<Button type="button" />}>
                {hasReceipt ? (
                  <FileSpreadsheetIcon data-icon="inline-start" />
                ) : canPresent ? (
                  <SendIcon data-icon="inline-start" />
                ) : (
                  <FolderOpenIcon data-icon="inline-start" />
                )}
                {presentationLabel}
              </DialogTrigger>
              <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
                <DialogHeader className="border-b px-5 py-4 pr-12">
                  <DialogTitle>{presentationLabel}</DialogTitle>
                  <DialogDescription className="sr-only">
                    {hasReceipt
                      ? 'Comprobante y datos de la presentación.'
                      : canPresent
                        ? 'Documentos de la solicitud y revisión previa a la presentación.'
                        : 'Documentos compartidos por las candidaturas de la solicitud.'}
                  </DialogDescription>
                </DialogHeader>
                <div className="min-h-0 overflow-y-auto px-5 py-4">
                  <ApplicationSubmissionPanel
                    application={application}
                    process={process}
                    canEdit={canEdit}
                    canPresent={canPresent}
                    actorName={actorName}
                  />
                </div>
              </DialogContent>
            </Dialog>
          ) : null}
        </div>
      </header>

      {substitutionRegistration ? (
        <Alert className="border-warning/30 bg-warning/10">
          <GitCompareArrowsIcon aria-hidden="true" />
          <AlertTitle>
            {isCorrection
              ? 'Solicitud de correcciones'
              : 'Solicitud de sustituciones'}
          </AlertTitle>
          <AlertDescription>
            {isCorrection
              ? 'El expediente original conserva los datos y documentos presentados. El IEPC revisará los cambios de cada candidatura.'
              : 'La solicitud anterior no cambia hasta que el IEPC resuelva la sustitución.'}
          </AlertDescription>
        </Alert>
      ) : canEdit ? (
        <RegistrationSubjectAlert
          application={application}
          delegated={access?.hasDelegation === true}
          hasSharedSlots={
            process?.nomination_assignments.some(
              (item) =>
                item.political_party_id === application.political_party_id,
            ) === true
          }
          canPresent={canPresent}
        />
      ) : null}

      {!isSubstitution || !canEdit ? (
        <ApplicationStageAlert
          applicationStatus={application.status}
          processStatus={process?.status}
        />
      ) : null}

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

      <Tabs defaultValue="candidaturas" className="min-w-0 gap-4">
        <div className="border-b">
          <TabsList variant="line" aria-label="Secciones de la solicitud">
            <TabsTrigger value="candidaturas" className="px-3">
              Candidaturas
            </TabsTrigger>
            {canAccessSharedDocuments && (
              <TabsTrigger value="cumplimiento" className="px-3">
                Cumplimiento
              </TabsTrigger>
            )}
          </TabsList>
        </div>
        <TabsContent value="candidaturas" className="min-w-0">
          <ApplicationCandidacyList
            application={application}
            process={process}
            registrations={visibleRegistrations}
            canEdit={canEdit}
            canAdd={canEdit && !isSubstitution}
            canAccessSharedDocuments={canAccessSharedDocuments}
            canViewDossier={hasDirectAccess}
            canRemoveRegistration={canRemoveRegistration}
            onAdd={() => setIsAddingCandidacy(true)}
          />
        </TabsContent>

        {canAccessSharedDocuments && (
          <TabsContent value="cumplimiento" className="min-w-0">
            <ApplicationCompliancePanel
              applicationId={application.id}
              directPartyId={application.political_party_id}
              shared={application.alliance_id !== null}
              lockVersion={application.lock_version}
              territoryByRegistration={
                process
                  ? new Map(
                      application.registrations.map((registration) => [
                        registration.id,
                        registrationTerritory(registration, process).label,
                      ]),
                    )
                  : undefined
              }
            />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}

function RegistrationSubjectAlert({
  application,
  delegated,
  hasSharedSlots,
  canPresent,
}: {
  application: ApplicationDraft
  delegated: boolean
  hasSharedSlots: boolean
  canPresent: boolean
}) {
  if (application.alliance_id !== null) {
    const isCommonCandidacy = application.alliance?.type === 'common_candidacy'

    return (
      <Alert className="border-information/30 bg-information/10">
        <HandshakeIcon aria-hidden="true" />
        <AlertTitle>
          {delegated
            ? 'Captura por convenio'
            : isCommonCandidacy
              ? 'Siglado de la candidatura común'
              : 'Solicitud compartida de coalición'}
        </AlertTitle>
        <AlertDescription>
          {delegated
            ? canPresent
              ? 'Incluye los cargos y caracteres siglados a los partidos autorizados.'
              : 'Incluye los cargos y caracteres siglados a los partidos autorizados. La cuenta no puede presentar esta solicitud.'
            : isCommonCandidacy
              ? 'Admite los cargos y caracteres que corresponden al partido según el siglado aprobado.'
              : 'Admite los cargos y caracteres asignados al partido político en el siglado aprobado.'}
        </AlertDescription>
      </Alert>
    )
  }

  if (application.political_party_id !== null) {
    if (!hasSharedSlots) return null

    return (
      <Alert className="border-information/30 bg-information/10">
        <Building2Icon aria-hidden="true" />
        <AlertTitle>Solicitud de partido político</AlertTitle>
        <AlertDescription>
          Admite espacios de participación directa. Los espacios siglados se
          capturan en la solicitud compartida del convenio.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert className="border-information/30 bg-information/10">
      <UserRoundIcon aria-hidden="true" />
      <AlertTitle>Solicitud de candidatura independiente</AlertTitle>
      <AlertDescription>
        Se limita a la demarcación acreditada.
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
  if (applicationStatus !== 'draft' || processStatus === 'open') return null

  if (processStatus === 'configured') {
    return (
      <Alert>
        <CalendarClockIcon aria-hidden="true" />
        <AlertTitle>Captura en borrador</AlertTitle>
        <AlertDescription>
          Las candidaturas se pueden capturar ahora. Las solicitudes se podrán
          presentar al abrir el registro.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert>
      <LockKeyholeIcon aria-hidden="true" />
      <AlertTitle>Captura no disponible</AlertTitle>
      <AlertDescription>
        En esta etapa no se pueden agregar candidaturas.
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
      )?.name ?? `Partido político n.º ${application.political_party_id}`
    )
  }

  if (application.alliance_id !== null) {
    return (
      application.alliance?.name ??
      process?.nomination_assignments.find(
        (item) => item.alliance_id === application.alliance_id,
      )?.alliance_name ??
      `Convenio n.º ${application.alliance_id}`
    )
  }

  return (
    process?.independent_applicants.find(
      (item) => item.id === application.independent_applicant_id,
    )?.applicant_name ??
    `Candidatura independiente n.º ${application.independent_applicant_id}`
  )
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}
