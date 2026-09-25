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
  onClose,
}: {
  application: ApplicationDraft
  registration: Registration
  member: Member
  process: SircProcess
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

  return (
    <div className="min-h-0 overflow-y-auto border-t bg-muted/20 px-5 py-5">
      <form
        className="mx-auto flex max-w-3xl flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault()
          onClose()
        }}
      >
        <ApiErrorAlert error={requirementsQuery.error} />

        {requirementsQuery.isPending ? <DocumentRequirementsSkeleton /> : null}

        {registrationContract && registrationContract.requirements.length > 0 ? (
          <DocumentRequirementGroup
            legend="Documentación de la candidatura"
            description="Documentos de la fórmula o candidatura completa. Requieren una sola carga."
            requirements={registrationContract.requirements}
            documents={registration.documents}
            applicationId={application.id}
          />
        ) : null}

        {registrationContract && memberContract ? <Separator /> : null}

        {memberContract ? (
          <DocumentRequirementGroup
            legend={`Documentación de la candidatura ${roleLabel(member.role).toLowerCase()}`}
            description="Documentos exclusivos de la persona registrada."
            requirements={memberContract.requirements}
            documents={member.documents}
            applicationId={application.id}
          />
        ) : null}

        <div className="flex justify-end">
          <Button type="submit">
            <FileCheck2Icon data-icon="inline-start" />
            Terminar carga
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
    <FieldSet>
      <FieldLegend>{legend}</FieldLegend>
      <FieldDescription>{description}</FieldDescription>
      <FieldGroup>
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
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  )
}

function roleLabel(role: Member['role']): string {
  return role === 'primary' ? 'Propietaria' : 'Suplente'
}
