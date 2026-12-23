import { useQuery } from '@tanstack/react-query'
import { FileCheck2Icon } from 'lucide-react'

import { Button } from '#/components/ui/button'
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from '#/components/ui/field'
import { Separator } from '#/components/ui/separator'
import { Skeleton } from '#/components/ui/skeleton'
import { applicationDocumentRequirementsQueryOptions } from '#/features/sirc/api/applications.api'
import { ApplicationDocumentUploader } from '#/features/sirc/components/applications/application-document-uploader'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import type { ApplicationDocumentRequirements } from '#/features/sirc/types/application-editor.types'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'

type Registration = ApplicationDraft['registrations'][number]
type Member = Registration['members'][number]

export function ApplicationMemberDocumentsForm({
  application,
  registration,
  member,
  canAccessSharedDocuments,
  onClose,
}: {
  application: ApplicationDraft
  registration: Registration
  member: Member
  process: SircProcess
  canAccessSharedDocuments: boolean
  onClose: () => void
}) {
  const requirementsQuery = useQuery(
    applicationDocumentRequirementsQueryOptions(application.id),
  )
  const registrationContract = requirementsQuery.data?.registrations.find(
    (item) => item.registration_id === registration.id,
  )
  const memberContract = registrationContract?.members.find(
    (item) => item.member_id === member.id,
  )
  const registrationRequirements =
    registrationContract?.requirements.filter(
      (requirement) => requirement.type !== 'statutory_selection_certificate',
    ) ?? []
  const hasRegistrationDocuments =
    canAccessSharedDocuments && registrationRequirements.length > 0
  const acceptanceFormat =
    registration.election_principle === 'proportional_representation'
      ? 'RP'
      : registration.election_principle === 'majority_relative'
        ? 'MR'
        : null

  return (
    <div className="min-h-0 overflow-y-auto border-t bg-muted/20 px-5 py-5">
      <form
        className="mx-auto flex w-full max-w-5xl min-w-0 flex-col gap-6 @container/documents"
        onSubmit={(event) => {
          event.preventDefault()
          onClose()
        }}
      >
        <ApiErrorAlert error={requirementsQuery.error} />

        {requirementsQuery.isPending ? <DocumentRequirementsSkeleton /> : null}

        {hasRegistrationDocuments ? (
          <DocumentRequirementGroup
            legend="Documentos de la candidatura"
            description="Se cargan una sola vez por candidatura."
            requirements={registrationRequirements}
            documents={registration.documents}
            applicationId={application.id}
          />
        ) : null}

        {hasRegistrationDocuments && memberContract ? <Separator /> : null}

        {memberContract ? (
          <DocumentRequirementGroup
            legend="Documentos personales"
            description={member.person?.full_name ?? roleLabel(member.role)}
            requirements={memberContract.requirements.map((requirement) =>
              requirement.type === 'candidate_application_form' &&
              acceptanceFormat
                ? {
                    ...requirement,
                    label: `Aceptación de la candidatura (Formato 2, ${acceptanceFormat})`,
                  }
                : requirement,
            )}
            documents={member.documents}
            applicationId={application.id}
          />
        ) : null}

        <div className="flex justify-end">
          <Button type="submit">
            <FileCheck2Icon data-icon="inline-start" />
            Cerrar documentos
          </Button>
        </div>
      </form>
    </div>
  )
}

function DocumentRequirementGroup({
  legend,
  description,
  requirements,
  documents,
  applicationId,
}: {
  legend: string
  description: string
  requirements: ApplicationDocumentRequirements['application']
  documents: ApplicationDraft['documents']
  applicationId: number
}) {
  return (
    <FieldSet className="min-w-0">
      <FieldLegend>{legend}</FieldLegend>
      <FieldDescription>{description}</FieldDescription>
      <FieldGroup className="grid grid-cols-1 items-start gap-4 @2xl/documents:grid-cols-2 [&>:only-child]:col-span-full">
        {requirements.map((requirement) => (
          <ApplicationDocumentUploader
            key={`${requirement.owner_type}-${requirement.owner_id}-${requirement.type}`}
            applicationId={applicationId}
            ownerType={requirement.owner_type}
            ownerId={requirement.owner_id}
            type={requirement.type}
            label={requirement.label}
            description={requirement.description}
            required={requirement.required}
            requirement={requirement.requirement}
            documents={documents}
            allowedFiles={requirement.allowed_files}
            maxBytes={requirement.max_bytes}
          />
        ))}
      </FieldGroup>
    </FieldSet>
  )
}

function DocumentRequirementsSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-label="Cargando documentos">
      <Skeleton className="h-5 w-48" />
      <div className="grid grid-cols-1 gap-4 @2xl/documents:grid-cols-2">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  )
}

function roleLabel(role: Member['role']): string {
  return role === 'primary' ? 'Propietaria' : 'Suplente'
}
