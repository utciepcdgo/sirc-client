import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CalendarClockIcon,
  CheckCircle2Icon,
  ClipboardCheckIcon,
  CopyIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  FileWarningIcon,
  FingerprintIcon,
  LoaderCircleIcon,
  RefreshCwIcon,
  SendIcon,
  ShieldCheckIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { Separator } from '#/components/ui/separator'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '#/components/ui/sheet'
import {
  applicationDocumentRequirementsQueryOptions,
  applicationReceiptQueryOptions,
  generateApplicationReceipt,
  getApplicationReceiptDownload,
  prevalidateApplication,
  submitApplication,
} from '#/features/sirc/api/applications.api'
import { sircQueryKeys } from '#/features/sirc/api/context.api'
import { ApplicationDocumentUploader } from '#/features/sirc/components/applications/application-document-uploader'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import {
  ApplicationStatusBadge,
  getApplicationStatusMeta,
} from '#/features/sirc/lib/application-status'
import type { ApplicationStatus } from '#/features/sirc/lib/application-status'
import type {
  ApplicationDraft,
  ApplicationPrevalidation,
  ApplicationReceipt,
} from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'

export function ApplicationSubmissionPanel({
  application,
  process,
  canEdit,
  actorName,
}: {
  application: ApplicationDraft
  process: SircProcess | undefined
  canEdit: boolean
  actorName: string
}) {
  const queryClient = useQueryClient()
  const [validation, setValidation] = useState<{
    result: ApplicationPrevalidation
    revision: string
  } | null>(null)
  const [confirmationOpen, setConfirmationOpen] = useState(false)
  const documentRevision = useMemo(
    () =>
      [
        application.lock_version,
        ...application.documents.map((document) => document.id),
        ...application.registrations.flatMap((item) =>
          item.members.flatMap((member) => [
            member.id,
            ...member.documents.map((document) => document.id),
          ]),
        ),
      ].join(':'),
    [application],
  )
  const documentRequirementsQuery = useQuery(
    applicationDocumentRequirementsQueryOptions(application.id),
  )
  const prevalidationMutation = useMutation({
    mutationFn: () => prevalidateApplication(application.id),
    onSuccess: (result) =>
      setValidation({ result, revision: documentRevision }),
  })
  const submissionMutation = useMutation({
    mutationFn: (idempotencyKey: string) =>
      submitApplication({
        applicationId: application.id,
        idempotencyKey,
      }),
    onSuccess: async (submitted) => {
      setConfirmationOpen(false)
      await queryClient.invalidateQueries({
        queryKey: sircQueryKeys.application(application.id),
      })
      await queryClient.invalidateQueries({
        queryKey: sircQueryKeys.applications(),
      })
      toast.success(`Solicitud ${submitted.folio} presentada.`)
    },
  })

  if (application.status !== 'draft') {
    return (
      <SubmittedApplicationPanel
        application={application}
        processName={process?.name ?? 'Proceso electoral'}
        actorName={actorName}
      />
    )
  }

  const prevalidation =
    validation?.revision === documentRevision ? validation.result : null
  const issues = prevalidation?.issues ?? []
  const observations = prevalidation?.observations ?? []
  const maySubmit =
    canEdit &&
    process?.status === 'open' &&
    prevalidation?.valid === true &&
    !submissionMutation.isPending

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-sm">Presentación</CardTitle>
          {prevalidation ? (
            <Badge variant="outline">
              {prevalidation.valid
                ? 'Puede presentarse'
                : `${issues.length} ${issues.length === 1 ? 'impedimento' : 'impedimentos'}`}
            </Badge>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {documentRequirementsQuery.data?.application.map((requirement) => (
          <ApplicationDocumentUploader
            key={requirement.type}
            applicationId={application.id}
            ownerType={requirement.owner_type}
            ownerId={requirement.owner_id}
            type={requirement.type}
            label={requirement.label}
            description={requirement.description}
            required={requirement.required}
            requirement={requirement.requirement}
            documents={application.documents}
            allowedFiles={requirement.allowed_files}
            maxBytes={requirement.max_bytes}
            disabled={!canEdit}
          />
        ))}

        <ApiErrorAlert
          error={prevalidationMutation.error ?? submissionMutation.error}
        />

        {prevalidation?.valid ? (
          <Alert>
            <CheckCircle2Icon aria-hidden="true" />
            <AlertTitle>Sin impedimentos para presentar</AlertTitle>
            <AlertDescription>
              Admite la presentación durante el periodo de registro. La recepción
              no implica aprobación de las candidaturas.
            </AlertDescription>
          </Alert>
        ) : issues.length > 0 ? (
          <Alert variant="destructive">
            <FileWarningIcon aria-hidden="true" />
            <AlertTitle>
              {issues.length}{' '}
              {issues.length === 1 ? 'impedimento' : 'impedimentos'} para presentar
            </AlertTitle>
            <AlertDescription>
              <ul className="flex list-disc flex-col gap-1 pl-4">
                {issues.map((issue) => (
                  <li key={`${issue.code}-${issue.path}`}>
                    {prevalidationIssueMessage(issue)}
                  </li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        ) : null}

        {observations.length > 0 ? (
          <Alert>
            <FileWarningIcon aria-hidden="true" />
            <AlertTitle>Observaciones del expediente</AlertTitle>
            <AlertDescription className="flex flex-col gap-2">
              <p>
                Las observaciones no impiden guardar ni presentar la solicitud.
              </p>
              <p>
                El cumplimiento de requisitos está sujeto a revisión del IEPC.
              </p>
              <ul className="flex list-disc flex-col gap-1 pl-4">
                {observations.map((observation) => (
                  <li key={`${observation.code}-${observation.path}`}>
                    {prevalidationIssueMessage(observation)}
                  </li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        ) : null}

        {process?.status !== 'open' ? (
          <p className="text-xs text-muted-foreground">
            Presentación disponible únicamente durante el periodo de registro.
          </p>
        ) : null}

        <div className="grid gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={!canEdit || prevalidationMutation.isPending}
            onClick={() => prevalidationMutation.mutate()}
          >
            {prevalidationMutation.isPending ? (
              <LoaderCircleIcon
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : (
              <ClipboardCheckIcon data-icon="inline-start" />
            )}
            Revisar expediente
          </Button>

          <Sheet open={confirmationOpen} onOpenChange={setConfirmationOpen}>
            <SheetTrigger
              render={<Button type="button" disabled={!maySubmit} />}
            >
              <SendIcon data-icon="inline-start" />
              Presentar solicitud
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Presentar solicitud</SheetTitle>
                <SheetDescription>
                  Se asignará un folio y el borrador dejará de ser editable.
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
                <dl className="grid overflow-hidden rounded-md border">
                  <ConfirmationDatum
                    label="Solicitud"
                    value={`#${application.id}`}
                  />
                  <ConfirmationDatum
                    label="Registros de candidatura"
                    value={String(application.registrations.length)}
                  />
                  <ConfirmationDatum
                    label="Integrantes capturados"
                    value={String(
                      application.registrations.reduce(
                        (total, item) => total + item.members.length,
                        0,
                      ),
                    )}
                  />
                </dl>
                <Alert>
                  <SendIcon aria-hidden="true" />
                  <AlertTitle>Confirmación formal</AlertTitle>
                  <AlertDescription>
                    Verifica que la solicitud firmada corresponda a este
                    expediente antes de continuar.
                  </AlertDescription>
                </Alert>
              </div>
              <SheetFooter>
                <SheetClose render={<Button type="button" variant="outline" />}>
                  Volver
                </SheetClose>
                <Button
                  type="button"
                  disabled={submissionMutation.isPending}
                  onClick={() =>
                    submissionMutation.mutate(
                      `application-${application.id}-${crypto.randomUUID()}`,
                    )
                  }
                >
                  {submissionMutation.isPending ? (
                    <LoaderCircleIcon
                      data-icon="inline-start"
                      className="animate-spin"
                    />
                  ) : (
                    <SendIcon data-icon="inline-start" />
                  )}
                  Confirmar presentación
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </CardContent>
    </Card>
  )
}

const statusSurfaceClassName: Record<ApplicationStatus, string | undefined> = {
  draft: undefined,
  submitted: 'border-information/30 bg-information/10',
  under_review: 'border-information/30 bg-information/10',
  requirements_pending: 'border-warning/30 bg-warning/10',
  resolved: 'border-success/30 bg-success/10',
  cancelled: 'border-destructive/30 bg-destructive/10',
}

function SubmittedApplicationPanel({
  application,
  processName,
  actorName,
}: {
  application: ApplicationDraft
  processName: string
  actorName: string
}) {
  const status = application.status as ApplicationStatus
  const meta = getApplicationStatusMeta(application.status)
  const StatusIcon = meta.icon
  const peopleCount = application.registrations.reduce(
    (total, registration) => total + registration.members.length,
    0,
  )
  const queryClient = useQueryClient()
  const receiptQuery = useQuery(applicationReceiptQueryOptions(application.id))
  const receipt = receiptQuery.data
  const payloadHash = application.payload_hash
  const receiptFileHash = receipt?.status === 'ready' ? receipt.sha256 : null
  const generateReceiptMutation = useMutation({
    mutationFn: () => generateApplicationReceipt(application.id),
    onSuccess: (generated) => {
      queryClient.setQueryData(
        sircQueryKeys.applicationReceipt(application.id),
        generated,
      )
      if (generated.status === 'ready') {
        toast.success('El comprobante electrónico está disponible.')
      } else {
        toast.error(
          generated.message ??
            'No fue posible preparar el comprobante electrónico.',
        )
      }
    },
  })
  const downloadReceiptMutation = useMutation({
    mutationFn: () => getApplicationReceiptDownload(application.id),
    onSuccess: ({ url }) => window.location.assign(url),
  })

  const copyHash = async (hash: string, label: string) => {
    try {
      await navigator.clipboard.writeText(hash)
      toast.success(`${label} copiada.`)
    } catch {
      toast.error(
        'No se pudo copiar la huella digital. El texto admite copia manual.',
      )
    }
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-sm">Seguimiento de la solicitud</CardTitle>
          <ApplicationStatusBadge status={application.status} />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <Alert className={statusSurfaceClassName[status]}>
          <StatusIcon aria-hidden="true" />
          <AlertTitle>{meta.title}</AlertTitle>
          <AlertDescription>{meta.description}</AlertDescription>
        </Alert>

        <section
          aria-labelledby="application-receipt-title"
          className="space-y-3"
        >
          <div className="flex items-center gap-2">
            <ShieldCheckIcon
              aria-hidden="true"
              className="size-4 text-muted-foreground"
            />
            <h3
              id="application-receipt-title"
              className="text-sm font-semibold"
            >
              Comprobante de presentación
            </h3>
          </div>

          <dl className="grid overflow-hidden rounded-lg border sm:grid-cols-2">
            <ReceiptDatum
              label="Folio"
              value={application.folio ?? 'Sin folio'}
            />
            <ReceiptDatum
              label="Presentada el"
              value={
                application.submitted_at
                  ? formatDateTime(application.submitted_at)
                  : 'Fecha no disponible'
              }
              icon={CalendarClockIcon}
            />
            <ReceiptDatum label="Sujeto de registro" value={actorName} />
            <ReceiptDatum label="Proceso electoral" value={processName} />
            <ReceiptDatum
              label="Registros de candidatura"
              value={String(application.registrations.length)}
            />
            <ReceiptDatum
              label="Integrantes capturados"
              value={String(peopleCount)}
            />
          </dl>

          <Alert
            className={
              receipt?.status === 'ready'
                ? 'border-success/30 bg-success/10'
                : receipt?.status === 'failed'
                  ? 'border-warning/30 bg-warning/10'
                  : 'border-information/30 bg-information/10'
            }
          >
            {receiptQuery.isLoading || receipt?.status === 'pending' ? (
              <LoaderCircleIcon aria-hidden="true" className="animate-spin" />
            ) : (
              <FileSpreadsheetIcon aria-hidden="true" />
            )}
            <AlertTitle>Comprobante electrónico</AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-3">
              <p>{receiptDescription(receipt, receiptQuery.isLoading)}</p>
              {receipt?.status === 'ready' ? (
                <p className="text-xs tabular-nums">
                  {receipt.filename}
                  {receipt.size_bytes === null
                    ? ''
                    : ` · ${formatFileSize(receipt.size_bytes)}`}
                </p>
              ) : null}
              {!receiptQuery.isLoading ? (
                receipt?.status === 'ready' ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={downloadReceiptMutation.isPending}
                    onClick={() => downloadReceiptMutation.mutate()}
                  >
                    {downloadReceiptMutation.isPending ? (
                      <LoaderCircleIcon
                        data-icon="inline-start"
                        className="animate-spin"
                      />
                    ) : (
                      <DownloadIcon data-icon="inline-start" />
                    )}
                    Descargar comprobante (.xlsx)
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                      receipt?.status === 'pending' ||
                      generateReceiptMutation.isPending
                    }
                    onClick={() => generateReceiptMutation.mutate()}
                  >
                    {generateReceiptMutation.isPending ? (
                      <LoaderCircleIcon
                        data-icon="inline-start"
                        className="animate-spin"
                      />
                    ) : (
                      <RefreshCwIcon data-icon="inline-start" />
                    )}
                    {receipt?.status === 'failed'
                      ? 'Intentar nuevamente'
                      : 'Generar comprobante'}
                  </Button>
                )
              ) : null}
            </AlertDescription>
          </Alert>

          <ApiErrorAlert
            error={
              receiptQuery.error ??
              generateReceiptMutation.error ??
              downloadReceiptMutation.error
            }
          />

          {payloadHash ? (
            <div className="rounded-lg border bg-muted/20 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="flex items-center gap-1.5 text-xs font-semibold">
                    <FingerprintIcon aria-hidden="true" className="size-3.5" />
                    Huella de los datos recibidos
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Identifica exactamente la información presentada en este
                    envío.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Copiar hash de integridad"
                  onClick={() =>
                    void copyHash(payloadHash, 'Huella de los datos recibidos')
                  }
                >
                  <CopyIcon data-icon="inline-start" />
                  Copiar
                </Button>
              </div>
              <code className="mt-3 block break-all rounded-md bg-background px-2.5 py-2 font-mono text-xs leading-relaxed text-foreground">
                {payloadHash}
              </code>
              {receiptFileHash ? (
                <div className="mt-3 flex flex-col gap-3">
                  <Separator />
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold">
                        Huella del archivo emitido
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Permite comprobar la integridad del archivo descargado.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label="Copiar huella del archivo emitido"
                      onClick={() =>
                        void copyHash(
                          receiptFileHash,
                          'Huella del archivo emitido',
                        )
                      }
                    >
                      <CopyIcon data-icon="inline-start" />
                      Copiar
                    </Button>
                  </div>
                  <code className="mt-2 block break-all rounded-md bg-background px-2.5 py-2 font-mono text-xs leading-relaxed text-foreground">
                    {receiptFileHash}
                  </code>
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      </CardContent>
    </Card>
  )
}

function ReceiptDatum({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string
  icon?: typeof CalendarClockIcon
}) {
  return (
    <div className="min-w-0 border-b px-3 py-2.5 odd:sm:border-r last:border-b-0 sm:nth-last-[-n+2]:border-b-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 flex min-w-0 items-center gap-1.5 text-sm font-medium tabular-nums">
        {Icon ? (
          <Icon aria-hidden="true" className="size-3.5 shrink-0" />
        ) : null}
        <span className="min-w-0 break-words">{value}</span>
      </dd>
    </div>
  )
}

function receiptDescription(
  receipt: ApplicationReceipt | null | undefined,
  isLoading: boolean,
): string {
  if (isLoading) {
    return 'Consultando el comprobante de presentación.'
  }
  if (!receipt) {
    return 'Comprobante pendiente de generación. No requiere presentar nuevamente la solicitud.'
  }

  return matchReceiptStatus(receipt)
}

function matchReceiptStatus(receipt: ApplicationReceipt): string {
  switch (receipt.status) {
    case 'pending':
      return 'El archivo foliado se está preparando con los datos y anexos recibidos.'
    case 'ready':
      return 'El archivo foliado contiene la fecha y hora de registro, el sujeto de registro, las candidaturas y el inventario de anexos recibidos.'
    case 'failed':
      return (
        receipt.message ??
        'No se pudo generar el comprobante. No requiere presentar nuevamente la solicitud.'
      )
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function ConfirmationDatum({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b px-3 py-2 last:border-b-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  )
}

const candidateFieldNames: Record<string, string> = {
  occupation: 'la ocupación',
  residence_condition: 'la condición de residencia',
  address_street: 'la calle',
  address_neighborhood: 'la colonia o localidad',
  address_state_name: 'la entidad federativa',
  address_country_code: 'el país',
  residence_started_on: 'la fecha de inicio de residencia',
}

function prevalidationIssueMessage(
  issue: ApplicationPrevalidation['issues'][number],
): string {
  const field = issue.path.split('.').at(-1) ?? ''
  const role = issue.path.includes('.members.primary.')
    ? 'Propietario: '
    : issue.path.includes('.members.substitute.')
      ? 'Suplente: '
      : ''

  if (issue.code === 'REQUIRED_DOCUMENT_MISSING') {
    return `${role}${issue.message}`
  }
  if (issue.code === 'CANDIDATE_FIELD_REQUIRED') {
    return `${role}falta ${candidateFieldNames[field] ?? 'un campo obligatorio'}.`
  }

  return issue.message
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}
