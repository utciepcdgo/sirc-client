import { useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  CircleDotIcon,
  Clock3Icon,
  DownloadIcon,
  EyeIcon,
  FileCheck2Icon,
  FileIcon,
  HistoryIcon,
  LoaderCircleIcon,
  MessageSquareReplyIcon,
  MessageSquareWarningIcon,
  SendIcon,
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '#/components/ui/collapsible'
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
import { DocumentPreviewDialog } from '#/features/sirc/components/shared/document-preview-dialog'
import {
  CandidacyChangeDialog,
  CandidacyChangeLink,
  CandidacyChangeOrigin,
  FormulaSubstitutionAction,
  SubstitutionBadge,
} from '#/features/sirc/components/dossiers/candidacy-substitution-panel'
import { candidacyContextLabel } from '#/features/sirc/lib/candidacy-slots'
import {
  documentTypeLabel,
  groupReceivedDocuments,
} from '#/features/sirc/lib/dossier-documents'
import {
  dossierCurrentChangeTargets,
  dossierMemberChanges,
} from '#/features/sirc/lib/dossier-adjustments'
import { usePortalAccreditation } from '#/features/sirc/lib/portal-accreditation'
import { previewMimeType } from '#/features/sirc/lib/document-preview'
import type { DocumentPreviewSource } from '#/features/sirc/lib/document-preview'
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
    (requirement) =>
      requirement.status === 'notified' && !requirement.historical_only,
  )
  const accreditation = usePortalAccreditation()
  const sameSubject =
    accreditation != null &&
    (accreditation.kind === 'political_party'
      ? dossier.registration_subject.type === 'political_party' &&
        accreditation.id === dossier.application.political_party_id
      : dossier.registration_subject.type === 'independent_candidacy' &&
        accreditation.id === dossier.application.independent_applicant_id)
  const subject = dossier.registration_subject
  const subjectPrefix =
    subject.type === 'coalition'
      ? 'Coalición'
      : subject.type === 'common_candidacy'
        ? 'Candidatura común'
        : ''
  const subjectName =
    subjectPrefix &&
    !subject.name
      .toLocaleLowerCase('es-MX')
      .startsWith(subjectPrefix.toLocaleLowerCase('es-MX'))
      ? `${subjectPrefix} ${subject.name}`
      : subject.name
  const territory = territoryLabel(dossier)
  const postulation = territory
    ? candidacyContextLabel(
        dossier.election.office_type,
        dossier.election.election_principle,
        Boolean(dossier.territory.district),
        dossier.election.list_position,
      )
    : undefined
  const title =
    territory ??
    (dossier.election.election_principle === 'proportional_representation'
      ? [
          'Representación proporcional',
          dossier.election.list_position != null
            ? `Posición ${dossier.election.list_position}`
            : null,
        ]
          .filter(Boolean)
          .join(' · ')
      : (candidacyContextLabel(
          dossier.election.office_type,
          dossier.election.election_principle,
          false,
          null,
        ) ?? 'Ámbito estatal'))

  return (
    <div className="content-stack">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="display-title max-w-none wrap-anywhere">{title}</h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <p className="text-base font-medium tabular-nums">
              {dossier.application.folio
                ? `Solicitud ${dossier.application.folio}`
                : `Solicitud N.º ${dossier.application.id}`}
            </p>
            <RegistrationStatusBadge status={dossier.registration.status} />
            <SubstitutionBadge dossier={dossier} />
          </div>
          {!sameSubject || postulation ? (
            <p className="text-sm text-muted-foreground">
              {[!sameSubject ? subjectName : null, postulation]
                .filter(Boolean)
                .join(' · ')}
            </p>
          ) : null}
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

      <CandidacyChangeOrigin dossier={dossier} />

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
  const documents = readyDocuments(dossier, requirement.member_ids)
  const requiredMembers = dossier.members.filter((member) =>
    requirement.member_ids?.includes(member.id),
  )
  const responseError =
    response.trim().length > 0 && response.trim().length < 20
      ? 'La respuesta requiere al menos 20 caracteres.'
      : null

  async function submitResponse() {
    if (response.trim().length < 20 || !requirement.can_respond) return

    await mutation.mutateAsync({
      requirementId: requirement.id,
      response,
      documentIds: selectedDocumentIds.filter((id) =>
        documents.some((document) => document.id === id),
      ),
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
              Fecha límite de respuesta:{' '}
              {formatDateTime(requirement.response_due_at)}.
            </CardDescription>
            {requiredMembers.length > 0 ? (
              <CardDescription>
                Corresponde a:{' '}
                {requiredMembers
                  .map((member) =>
                    member.role === 'primary'
                      ? 'Persona propietaria'
                      : 'Suplencia',
                  )
                  .join(' y ')}
                .
              </CardDescription>
            ) : null}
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
                            <DossierAttachmentText document={document} />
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
  const accreditation = usePortalAccreditation()
  const currentTargets = dossierCurrentChangeTargets(dossier)
  const representativePartyId =
    accreditation?.kind === 'political_party' ? accreditation.id : null

  function outsideAccreditedParty(
    party: DossierMember['origin_political_party'],
  ) {
    return (
      representativePartyId !== null &&
      (party?.id ??
        dossier.application.political_party_id ??
        representativePartyId) !== representativePartyId
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b">
        <CardTitle className="text-base">Integrantes</CardTitle>
        <FormulaSubstitutionAction dossier={dossier} />
      </CardHeader>
      <CardContent className="px-0">
        <div className="divide-y">
          {dossier.members.map((member) => {
            const submitted = dossier.submitted_snapshot?.members.find(
              ({ id }) => id === member.id,
            )
            const presentedName =
              submitted?.person?.full_name ?? member.person.full_name
            const current = currentTargets.find(
              (target) => target.role === member.role,
            )
            const historical =
              member.is_substituted === true || current !== undefined
            const party = member.origin_political_party
            const otherParty = outsideAccreditedParty(party)
            return (
              <article
                key={member.id}
                className="flex min-w-0 flex-col gap-2 px-4 py-4 sm:px-5"
              >
                {current ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <MemberHeading name={current.name} role={current.role} />
                    {!otherParty ? (
                      <MemberChangeActions
                        dossier={dossier}
                        memberId={current.id}
                        canStart
                      />
                    ) : null}
                  </div>
                ) : null}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {current ? (
                    <p className="min-w-0 wrap-anywhere text-sm text-muted-foreground">
                      {current.name === presentedName
                        ? 'Versión anterior'
                        : `Versión anterior · ${presentedName}`}
                    </p>
                  ) : (
                    <MemberHeading
                      name={presentedName}
                      role={member.role}
                      historical={historical}
                    />
                  )}
                  {!otherParty ? (
                    <MemberChangeActions
                      dossier={dossier}
                      memberId={member.id}
                      canStart={!historical}
                    />
                  ) : null}
                </div>
                {party &&
                party.id !== dossier.application.political_party_id &&
                party.id !== representativePartyId ? (
                  <p className="text-sm text-muted-foreground">
                    Siglado a {party.name}
                  </p>
                ) : null}
                {member.affirmative_actions.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {member.affirmative_actions.map((action) => (
                      <Badge key={action.id} variant="information">
                        {action.category_name ?? 'Medida compensatoria'}
                      </Badge>
                    ))}
                  </div>
                ) : null}
                <MemberReadOnlyDetails
                  member={member}
                  submitted={submitted}
                  historical={historical}
                />
              </article>
            )
          })}
          {currentTargets
            .filter(
              (target) =>
                !dossier.members.some((member) => member.role === target.role),
            )
            .map((target) => (
              <article
                key={target.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-5"
              >
                <MemberHeading name={target.name} role={target.role} />
                <MemberChangeActions
                  dossier={dossier}
                  memberId={target.id}
                  canStart={!outsideAccreditedParty(null)}
                />
              </article>
            ))}
        </div>
      </CardContent>
    </Card>
  )
}

function MemberHeading({
  name,
  role,
  historical = false,
}: {
  name: string
  role: DossierMember['role']
  historical?: boolean
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
      <span className="text-sm text-muted-foreground">
        {role === 'primary' ? 'Propietario' : 'Suplencia'}
      </span>
      <h3 className="min-w-0 wrap-anywhere font-medium">{name}</h3>
      {historical ? <Badge variant="outline">Versión anterior</Badge> : null}
    </div>
  )
}

function MemberChangeActions({
  dossier,
  memberId,
  canStart,
}: {
  dossier: RegistrationDossier
  memberId: number
  canStart: boolean
}) {
  const { correction, substitution, pending, lastResolved } =
    dossierMemberChanges(dossier, memberId)
  if (pending) return <CandidacyChangeLink change={pending} />
  if ((!canStart || (!correction && !substitution)) && !lastResolved)
    return null

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      {canStart && correction ? (
        <CandidacyChangeDialog
          dossier={dossier}
          correction
          member={correction}
        />
      ) : null}
      {canStart && substitution ? (
        <CandidacyChangeDialog dossier={dossier} member={substitution} />
      ) : null}
      {lastResolved ? <CandidacyChangeLink change={lastResolved} /> : null}
    </div>
  )
}

type DossierMember = RegistrationDossier['members'][number]
type SubmittedMember = NonNullable<
  RegistrationDossier['submitted_snapshot']
>['members'][number]

function MemberReadOnlyDetails({
  member,
  submitted,
  historical,
}: {
  member: DossierMember
  submitted?: SubmittedMember
  historical: boolean
}) {
  const person = submitted ? submitted.person : member.person
  const details = submitted ? submitted.details : member.details
  const birthPlace = submitted?.person
  const birthDate = person?.birth_date?.slice(0, 10)
  const residenceDate = details?.residence_started_on
  const fields: Array<[string, unknown]> = [
    ['Fecha de nacimiento', shortCivilDate(birthDate)],
    ['País de nacimiento', birthPlace?.birth_country?.name],
    ['Estado de nacimiento', birthPlace?.birth_state_name],
    ['Municipio de nacimiento', birthPlace?.birth_municipality_name],
    [
      'Sexo',
      person?.parity_gender
        ? dossierGenderLabel(person.parity_gender)
        : undefined,
    ],
    ['Ocupación', details?.occupation],
    ['Sección electoral', birthPlace?.voter_section],
    ['Año de emisión', birthPlace?.voter_issue_year],
    ['Estado de residencia', details?.address_state_name],
    ['Municipio de residencia', details?.address_municipality_name],
    ['Calle', details?.address_street],
    ['Colonia', details?.address_neighborhood],
    ['Número exterior', details?.address_exterior_number],
    ['Número interior', details?.address_interior_number],
    ['Residencia desde', shortCivilDate(residenceDate)],
    ['Sobrenombre', details?.ballot_nickname],
  ]
  const visibleFields = fields.filter(
    ([, value]) =>
      (typeof value === 'string' && value.trim().length > 0) ||
      typeof value === 'number',
  )
  if (!visibleFields.length) return null

  return (
    <Collapsible className="mt-2">
      <CollapsibleTrigger
        render={<Button variant="ghost" type="button" size="sm" />}
      >
        {historical ? 'Datos de la versión anterior' : 'Ver datos'}
        <ChevronDownIcon data-icon="inline-end" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <dl className="mt-2 grid gap-x-6 gap-y-3 border-t pt-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleFields.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="break-words text-sm font-medium">
                {String(value)}
              </dd>
            </div>
          ))}
        </dl>
      </CollapsibleContent>
    </Collapsible>
  )
}

function shortCivilDate(value: unknown) {
  if (typeof value !== 'string') return undefined
  const date = /^(\d{4})-(\d{2})-(\d{2})(?:$|T| )/.exec(value)
  return date ? `${date[3]}/${date[2]}/${date[1]}` : undefined
}

function dossierGenderLabel(value: string) {
  if (value === 'female') return 'Mujer'
  if (value === 'male') return 'Hombre'
  if (value === 'non_binary') return 'No binario'
  return undefined
}

function DocumentsCard({ dossier }: { dossier: RegistrationDossier }) {
  const groups = groupReceivedDocuments(dossier)

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-base">Documentación recibida</CardTitle>
      </CardHeader>
      <CardContent>
        {groups.length === 0 ? (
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
          <div className="flex flex-col gap-5">
            {groups.map((group) => {
              const headingId = `dossier-documents-${group.id}`
              return (
                <section
                  key={group.id}
                  aria-labelledby={headingId}
                  className="flex min-w-0 flex-col gap-2"
                >
                  <h3 id={headingId} className="text-sm font-semibold">
                    {group.label}
                  </h3>
                  <ul className="grid gap-2 2xl:grid-cols-2">
                    {group.documents.map((document) => (
                      <li key={document.id} className="min-w-0">
                        <DossierDocumentAttachment
                          document={document}
                          ownerLabelId={headingId}
                          ownerLabel={group.label}
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function DossierAttachmentText({ document }: { document: DossierDocument }) {
  return (
    <AttachmentContent>
      <AttachmentTitle className="whitespace-normal wrap-break-word">
        {documentTypeLabel(document)}
      </AttachmentTitle>
      <AttachmentDescription title={document.name}>
        {document.name} · {formatBytes(document.size_bytes)}
      </AttachmentDescription>
    </AttachmentContent>
  )
}

function DossierDocumentAttachment({
  document,
  ownerLabelId,
  ownerLabel,
}: {
  document: DossierDocument
  ownerLabelId: string
  ownerLabel: string
}) {
  const [preview, setPreview] = useState<DocumentPreviewSource | null>(null)
  const previewTrigger = useRef<HTMLButtonElement>(null)
  const mimeType = previewMimeType(document.name, document.mime_type)
  const label = documentTypeLabel(document)
  const download = useMutation({
    mutationFn: getDocumentDownload,
    onSuccess: (url) => window.location.assign(url),
    onError: () => toast.error('No se pudo preparar la descarga.'),
  })

  return (
    <>
      <Attachment className="w-full">
        <AttachmentMedia>
          <FileCheck2Icon aria-hidden="true" />
        </AttachmentMedia>
        <DossierAttachmentText document={document} />
        <AttachmentActions>
          {mimeType ? (
            <AttachmentAction
              ref={previewTrigger}
              type="button"
              size="sm"
              variant="outline"
              aria-haspopup="dialog"
              aria-label={`Ver ${label}: ${document.name}`}
              aria-describedby={ownerLabelId}
              onClick={() =>
                setPreview({
                  kind: 'stored',
                  id: document.id,
                  name: document.name,
                  mimeType,
                })
              }
            >
              <EyeIcon data-icon="inline-start" />
              Ver documento
            </AttachmentAction>
          ) : (
            <AttachmentAction
              type="button"
              size="sm"
              variant="outline"
              disabled={download.isPending}
              aria-label={`Descargar ${label}: ${document.name}`}
              aria-describedby={ownerLabelId}
              onClick={() => download.mutate(document.id)}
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
          )}
        </AttachmentActions>
      </Attachment>
      {preview ? (
        <DocumentPreviewDialog
          source={preview}
          title={label}
          contextLabel={ownerLabel}
          returnFocus={previewTrigger}
          onClose={() => setPreview(null)}
        />
      ) : null}
    </>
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

function readyDocuments(
  dossier: RegistrationDossier,
  memberIds?: number[] | null,
): DossierDocument[] {
  const documents = [
    ...dossier.application_documents,
    ...dossier.registration_documents,
    ...dossier.members
      .filter((member) => memberIds == null || memberIds.includes(member.id))
      .flatMap((member) => member.documents),
  ]

  return [
    ...new Map(documents.map((document) => [document.id, document])).values(),
  ]
    .filter((document) => document.status === 'ready')
    .sort((left, right) => left.name.localeCompare(right.name, 'es-MX'))
}

function territoryLabel(dossier: RegistrationDossier): string | null {
  if (dossier.territory.district) {
    const district = dossier.territory.district
    return [
      `Distrito ${district.roman_numeral ?? district.number}`,
      district.head_name,
    ]
      .filter(Boolean)
      .join(' · ')
  }
  if (dossier.territory.municipality) {
    return `Municipio de ${dossier.territory.municipality.name}`
  }
  return null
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
