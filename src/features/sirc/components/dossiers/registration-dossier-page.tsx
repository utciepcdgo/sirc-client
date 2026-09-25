import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  CircleDotIcon,
  Clock3Icon,
  DownloadIcon,
  FileCheck2Icon,
  FileIcon,
  HistoryIcon,
  LoaderCircleIcon,
  MessageSquareReplyIcon,
  MessageSquareWarningIcon,
  SendIcon,
  UserRoundIcon,
  XCircleIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from '#/components/ui/attachment'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Checkbox } from '#/components/ui/checkbox'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '#/components/ui/field'
import { Separator } from '#/components/ui/separator'
import { Textarea } from '#/components/ui/textarea'
import { requirementResponseMutationOptions } from '#/features/sirc/api/dossiers.api'
import { getDocumentDownload } from '#/features/sirc/api/documents.api'
import { ApplicationDocumentUploader } from '#/features/sirc/components/applications/application-document-uploader'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import {
  CandidacySubstitutionPanel,
  SubstitutionBadge,
} from '#/features/sirc/components/dossiers/candidacy-substitution-panel'
import { officeLabel, roleLabel } from '#/features/sirc/lib/candidacy-slots'
import { RegistrationStatusBadge } from '#/features/sirc/lib/registration-status'
import type { RegistrationDossier } from '#/features/sirc/types/dossier.types'

type DossierDocument = RegistrationDossier['application_documents'][number]
type Requirement = RegistrationDossier['requirements'][number]

export function RegistrationDossierPage({
  dossier,
}: {
  dossier: RegistrationDossier
}) {
  const activeRequirement = dossier.requirements.find(
    (requirement) => requirement.status === 'notified',
  )
  const territory = territoryLabel(dossier)

  return (
    <div className="content-stack">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            {dossier.application.folio
              ? `Solicitud ${dossier.application.folio}`
              : `Solicitud N.º ${dossier.application.id}`}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="display-title">Expediente de candidatura</h1>
            <RegistrationStatusBadge status={dossier.registration.status} />
            <SubstitutionBadge dossier={dossier} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {territory} · {officeLabel(dossier.election.office_type)} ·{' '}
            {dossier.registration_subject.name}
          </p>
        </div>
        <Button
          variant="outline"
          render={
            <Link
              to="/solicitudes/$applicationId"
              params={{ applicationId: String(dossier.application.id) }}
              preload="intent"
            />
          }
          nativeButton={false}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Volver a la solicitud
        </Button>
      </header>

      <CandidacySubstitutionPanel dossier={dossier} />

      {activeRequirement ? (
        <ActiveRequirementPanel
          dossier={dossier}
          requirement={activeRequirement}
        />
      ) : dossier.registration.status === 'correction_submitted' ? (
        <Alert className="border-information/30 bg-information/10">
          <Clock3Icon aria-hidden="true" />
          <AlertTitle>Respuesta recibida por el IEPC</AlertTitle>
          <AlertDescription>
            La aclaración y los documentos seleccionados están en revisión.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.65fr)] xl:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <MembersCard dossier={dossier} />
          <DocumentsCard dossier={dossier} />
          {dossier.requirements.length > 0 ? (
            <RequirementsHistoryCard requirements={dossier.requirements} />
          ) : null}
        </div>
        <TimelineCard dossier={dossier} />
      </div>
    </div>
  )
}

function ActiveRequirementPanel({
  dossier,
  requirement,
}: {
  dossier: RegistrationDossier
  requirement: Requirement
}) {
  const queryClient = useQueryClient()
  const [response, setResponse] = useState('')
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<number[]>([])
  const mutation = useMutation(
    requirementResponseMutationOptions(
      queryClient,
      dossier.application.id,
      dossier.registration.id,
    ),
  )
  const documents = readyDocuments(dossier)
  const responseError =
    response.trim().length > 0 && response.trim().length < 20
      ? 'La respuesta requiere al menos 20 caracteres.'
      : null

  async function submitResponse() {
    if (response.trim().length < 20 || !requirement.can_respond) return

    await mutation.mutateAsync({
      requirementId: requirement.id,
      response,
      documentIds: selectedDocumentIds,
    })
    setResponse('')
    setSelectedDocumentIds([])
    toast.success('El IEPC recibió la respuesta al requerimiento.')
  }

  return (
    <Card className="border-warning/40">
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquareWarningIcon aria-hidden="true" />
              Requerimiento pendiente
            </CardTitle>
            <CardDescription>
              Fecha límite de respuesta: {formatDateTime(requirement.response_due_at)}.
            </CardDescription>
          </div>
          <Badge variant="warning">
            <Clock3Icon aria-hidden="true" />
            {requirement.instance === 'first'
              ? 'Primer requerimiento'
              : 'Segundo requerimiento'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <Alert className="border-warning/30 bg-warning/10">
          <MessageSquareWarningIcon aria-hidden="true" />
          <AlertTitle>{requirement.subject}</AlertTitle>
          <AlertDescription className="whitespace-pre-wrap">
            {requirement.reason}
          </AlertDescription>
        </Alert>

        {requirement.legal_basis.length > 0 ? (
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Fundamento informado
            </p>
            {requirement.legal_basis.map((basis, index) => (
              <p key={index} className="text-sm">
                {legalBasisLabel(basis)}
              </p>
            ))}
          </div>
        ) : null}

        <Separator />

        {!requirement.can_respond ? (
          <Alert variant="destructive">
            <XCircleIcon aria-hidden="true" />
            <AlertTitle>No es posible presentar la respuesta</AlertTitle>
            <AlertDescription>
              {dossier.capabilities.can_respond_to_requirements
                ? 'El plazo de respuesta venció. La continuación del trámite requiere indicaciones del IEPC.'
                : 'Esta cuenta no tiene autorización para responder requerimientos de la candidatura.'}
            </AlertDescription>
          </Alert>
        ) : null}

        <FieldSet>
          <FieldLegend>Atender el requerimiento</FieldLegend>
          <FieldDescription>
            Registra las correcciones o aclaraciones. Admite documentos
            existentes y documentación complementaria.
          </FieldDescription>
          <FieldGroup>
            <Field data-invalid={responseError !== null}>
              <FieldLabel htmlFor="requirement-response">Respuesta</FieldLabel>
              <Textarea
                id="requirement-response"
                value={response}
                rows={5}
                maxLength={20000}
                aria-invalid={responseError !== null}
                placeholder="Correcciones o aclaraciones y documentos de respaldo."
                disabled={!requirement.can_respond || mutation.isPending}
                onChange={(event) => setResponse(event.target.value)}
              />
              <FieldDescription>
                {response.length.toLocaleString('es-MX')} de 20,000 caracteres.
              </FieldDescription>
              <FieldError>{responseError}</FieldError>
            </Field>

            <FieldSet>
              <FieldLegend variant="label">
                Documentos que acompañan la respuesta
              </FieldLegend>
              <FieldDescription>
                Incluye en la respuesta únicamente los archivos seleccionados.
              </FieldDescription>
              {documents.length > 0 ? (
                <div
                  data-slot="checkbox-group"
                  className="grid gap-2 lg:grid-cols-2"
                >
                  {documents.map((document) => {
                    const checked = selectedDocumentIds.includes(document.id)
                    return (
                      <FieldLabel key={document.id}>
                        <Field orientation="horizontal">
                          <Checkbox
                            checked={checked}
                            disabled={
                              !requirement.can_respond || mutation.isPending
                            }
                            onCheckedChange={(nextChecked) =>
                              setSelectedDocumentIds((current) =>
                                nextChecked
                                  ? [...new Set([...current, document.id])]
                                  : current.filter((id) => id !== document.id),
                              )
                            }
                          />
                          <Attachment size="sm" className="min-w-0 flex-1">
                            <AttachmentMedia>
                              <FileIcon aria-hidden="true" />
                            </AttachmentMedia>
                            <AttachmentContent>
                              <AttachmentTitle>{document.name}</AttachmentTitle>
                              <AttachmentDescription>
                                {documentTypeLabel(document.type)} ·{' '}
                                {formatBytes(document.size_bytes)}
                              </AttachmentDescription>
                            </AttachmentContent>
                          </Attachment>
                        </Field>
                      </FieldLabel>
                    )
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No hay documentos disponibles para adjuntar a la respuesta.
                </p>
              )}
            </FieldSet>

            <ApplicationDocumentUploader
              applicationId={dossier.application.id}
              ownerType="registration"
              ownerId={dossier.registration.id}
              type="other"
              label="Documentación complementaria"
              description="La carga no adjunta el documento a la respuesta. Su inclusión requiere seleccionarlo en la lista anterior."
              requirement="optional"
              documents={dossier.registration_documents}
              allowedFiles={{
                pdf: ['application/pdf'],
                jpg: ['image/jpeg'],
                jpeg: ['image/jpeg'],
                png: ['image/png'],
              }}
              maxBytes={15 * 1024 * 1024}
              disabled={!requirement.can_respond || mutation.isPending}
            />

            <ApiErrorAlert
              error={mutation.error}
              title="No se presentó la respuesta"
            />

            <div className="flex justify-end">
              <Button
                type="button"
                disabled={
                  !requirement.can_respond ||
                  mutation.isPending ||
                  response.trim().length < 20
                }
                onClick={() => void submitResponse()}
              >
                {mutation.isPending ? (
                  <LoaderCircleIcon
                    data-icon="inline-start"
                    className="animate-spin"
                  />
                ) : (
                  <SendIcon data-icon="inline-start" />
                )}
                Presentar respuesta
              </Button>
            </div>
          </FieldGroup>
        </FieldSet>
      </CardContent>
    </Card>
  )
}

function MembersCard({ dossier }: { dossier: RegistrationDossier }) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-base">
          Integrantes de la candidatura
        </CardTitle>
        <CardDescription>
          Personas y medidas compensatorias que forman parte de la fórmula.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <div className="divide-y">
          {dossier.members.map((member) => (
            <article key={member.id} className="flex gap-3 px-5 py-4">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                <UserRoundIcon aria-hidden="true" className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{member.person.full_name}</p>
                  <Badge variant="outline">{roleLabel(member.role)}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {member.origin_political_party?.name ??
                    dossier.political_party?.name ??
                    dossier.registration_subject.name}
                </p>
                {member.affirmative_actions.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {member.affirmative_actions.map((action) => (
                      <Badge key={action.id} variant="information">
                        {action.category_name ?? 'Medida compensatoria'}
                      </Badge>
                    ))}
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function DocumentsCard({ dossier }: { dossier: RegistrationDossier }) {
  const documents = readyDocuments(dossier)

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-base">Documentación recibida</CardTitle>
        <CardDescription>
          Archivos vigentes que forman parte de este expediente.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {documents.length === 0 ? (
          <Empty className="border-0 py-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileCheck2Icon />
              </EmptyMedia>
              <EmptyTitle>Sin documentos disponibles</EmptyTitle>
              <EmptyDescription>
                Todavía no hay archivos listos para consulta en esta
                candidatura.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid gap-2 md:grid-cols-2">
            {documents.map((document) => (
              <DossierDocumentAttachment
                key={document.id}
                document={document}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function DossierDocumentAttachment({
  document,
}: {
  document: DossierDocument
}) {
  const download = useMutation({
    mutationFn: getDocumentDownload,
    onError: () =>
      toast.error('No se pudo preparar la descarga.'),
  })

  async function openDownload() {
    const url = await download.mutateAsync(document.id)
    window.location.assign(url)
  }

  return (
    <Attachment className="w-full">
      <AttachmentMedia>
        <FileCheck2Icon aria-hidden="true" />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{document.name}</AttachmentTitle>
        <AttachmentDescription>
          {documentTypeLabel(document.type)} ·{' '}
          {formatBytes(document.size_bytes)}
        </AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction
          type="button"
          size="sm"
          variant="outline"
          disabled={download.isPending}
          aria-label={`Descargar ${document.name}`}
          onClick={() => void openDownload()}
        >
          {download.isPending ? (
            <LoaderCircleIcon
              data-icon="inline-start"
              className="animate-spin"
            />
          ) : (
            <DownloadIcon data-icon="inline-start" />
          )}
          Descargar
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  )
}

function RequirementsHistoryCard({
  requirements,
}: {
  requirements: Requirement[]
}) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-base">Requerimientos</CardTitle>
        <CardDescription>
          Solicitudes de aclaración y respuestas presentadas durante la
          revisión.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {requirements.map((requirement, index) => (
          <section key={requirement.id} className="flex flex-col gap-3">
            {index > 0 ? <Separator /> : null}
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium">{requirement.subject}</p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  Emitido {formatDateTime(requirement.issued_at)}
                </p>
              </div>
              <RequirementStatusBadge status={requirement.status} />
            </div>
            <p className="text-sm whitespace-pre-wrap">{requirement.reason}</p>
            {requirement.responses.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-lg bg-muted/50 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium">Respuesta presentada</p>
                  <Badge variant="outline">Versión {item.version}</Badge>
                </div>
                <p className="text-sm whitespace-pre-wrap">{item.response}</p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {formatDateTime(item.submitted_at)}
                  {item.submitted_by_name ? ` · ${item.submitted_by_name}` : ''}
                </p>
                {item.review_notes ? (
                  <Alert
                    className={
                      item.status === 'accepted'
                        ? 'border-success/30 bg-success/10'
                        : 'border-warning/30 bg-warning/10'
                    }
                  >
                    {item.status === 'accepted' ? (
                      <CheckCircle2Icon aria-hidden="true" />
                    ) : (
                      <MessageSquareWarningIcon aria-hidden="true" />
                    )}
                    <AlertTitle>
                      {item.status === 'accepted'
                        ? 'Respuesta aceptada'
                        : 'La respuesta necesita atención'}
                    </AlertTitle>
                    <AlertDescription>{item.review_notes}</AlertDescription>
                  </Alert>
                ) : null}
              </div>
            ))}
          </section>
        ))}
      </CardContent>
    </Card>
  )
}

function TimelineCard({ dossier }: { dossier: RegistrationDossier }) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2 text-base">
          <HistoryIcon aria-hidden="true" />
          Línea de tiempo
        </CardTitle>
        <CardDescription>
          Seguimiento cronológico de esta candidatura.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {dossier.timeline.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No hay movimientos registrados.
          </p>
        ) : (
          <ol className="flex flex-col">
            {dossier.timeline.map((entry, index) => {
              const Icon = timelineIcon(entry.type)
              return (
                <li
                  key={entry.id}
                  className="relative flex gap-3 pb-5 last:pb-0"
                >
                  {index < dossier.timeline.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-8 bottom-0 left-4 w-px bg-border"
                    />
                  ) : null}
                  <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full border bg-background">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-sm font-medium">{entry.title}</p>
                    {entry.description ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {entry.description}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                      {formatDateTime(entry.occurred_at)}
                      {entry.performed_by_name
                        ? ` · ${entry.performed_by_name}`
                        : ''}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}

function RequirementStatusBadge({ status }: { status: Requirement['status'] }) {
  const labels: Record<Requirement['status'], string> = {
    draft: 'En preparación',
    notified: 'Pendiente de respuesta',
    responded: 'Respuesta en revisión',
    accepted: 'Atendido',
    rejected: 'Respuesta no aceptada',
    expired: 'Plazo vencido',
    cancelled: 'Cancelado',
  }
  const variants: Record<
    Requirement['status'],
    'outline' | 'information' | 'warning' | 'success' | 'error'
  > = {
    draft: 'outline',
    notified: 'warning',
    responded: 'information',
    accepted: 'success',
    rejected: 'warning',
    expired: 'error',
    cancelled: 'outline',
  }
  const Icon =
    status === 'accepted'
      ? CheckCircle2Icon
      : status === 'expired'
        ? XCircleIcon
        : status === 'responded'
          ? MessageSquareReplyIcon
          : MessageSquareWarningIcon

  return (
    <Badge variant={variants[status]}>
      <Icon aria-hidden="true" />
      {labels[status]}
    </Badge>
  )
}

function readyDocuments(dossier: RegistrationDossier): DossierDocument[] {
  const documents = [
    ...dossier.application_documents,
    ...dossier.registration_documents,
    ...dossier.members.flatMap((member) => member.documents),
  ]

  return [
    ...new Map(documents.map((document) => [document.id, document])).values(),
  ]
    .filter((document) => document.status === 'ready')
    .sort((left, right) => left.name.localeCompare(right.name, 'es-MX'))
}

function territoryLabel(dossier: RegistrationDossier): string {
  if (dossier.territory.district) {
    const district = dossier.territory.district
    return [
      `Distrito Electoral Local ${district.roman_numeral ?? district.number}`,
      district.head_name,
    ]
      .filter(Boolean)
      .join(' · ')
  }
  if (dossier.territory.municipality) {
    return `Municipio de ${dossier.territory.municipality.name}`
  }
  return 'Ámbito estatal'
}

function timelineIcon(type: string) {
  if (type === 'requirement_issued') return MessageSquareWarningIcon
  if (type === 'requirement_responded') return MessageSquareReplyIcon
  if (type === 'requirement_response_accepted') return CheckCircle2Icon
  if (type === 'requirement_response_rejected') return XCircleIcon
  return CircleDotIcon
}

function legalBasisLabel(basis: Record<string, unknown>): string {
  const parts = [
    basis.law,
    basis.article,
    basis.section,
    basis.description,
  ].filter(
    (value): value is string => typeof value === 'string' && value.length > 0,
  )
  return parts.length > 0
    ? parts.join(' · ')
    : 'Fundamento registrado por el IEPC.'
}

function documentTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    other: 'Documentación complementaria',
    birth_certificate: 'Acta de nacimiento',
    voter_credential: 'Credencial para votar',
    residence_evidence: 'Constancia de residencia',
    statutory_selection_certificate: 'Constancia de selección estatutaria',
    rnoa_certificate: 'Certificado de no inscripción en el RNOA',
    ine_snr_application: 'Solicitud del SNR del INE',
    ballot_photo: 'Fotografía digital',
  }
  return (
    labels[type] ??
    type
      .replaceAll('_', ' ')
      .replace(/^./, (letter) => letter.toLocaleUpperCase('es-MX'))
  )
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`
  return `${(bytes / 1024 / 1024).toLocaleString('es-MX', { maximumFractionDigits: 1 })} MB`
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}
