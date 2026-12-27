import { useId, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '#/components/ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { municipalitiesQueryOptions } from '#/features/sirc/api/applications.api'
import { ApplicationDocumentUploader } from '#/features/sirc/components/applications/application-document-uploader'
import {
  officeLabel,
  registrationTerritory,
} from '#/features/sirc/lib/candidacy-slots'
import type { ApplicationDocumentRequirements } from '#/features/sirc/types/application-editor.types'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'

type DocumentRequirement =
  ApplicationDocumentRequirements['application'][number]
type Registration = ApplicationDraft['registrations'][number]

const signedRequestType = 'signed_registration_request'
const statutorySelectionType = 'statutory_selection_certificate'

export function ApplicationPresentationDocuments({
  application,
  contract,
  process,
  canEdit,
}: {
  application: ApplicationDraft
  contract: ApplicationDocumentRequirements
  process: SircProcess | undefined
  canEdit: boolean
}) {
  const selectorId = useId()
  const [selection, setSelection] = useState<{
    id: number
    opened: number[]
  }>()
  const signedRequest = contract.application.find(
    (requirement) => requirement.type === signedRequestType,
  )
  const statutoryRequirements = new Map(
    contract.registrations.map((entry) => [
      entry.registration_id,
      entry.requirements.find(
        (requirement) =>
          requirement.type === statutorySelectionType &&
          requirement.owner_type === 'registration' &&
          requirement.owner_id === entry.registration_id,
      ),
    ]),
  )
  const formulas = application.registrations.flatMap((registration) => {
    const requirement = statutoryRequirements.get(registration.id)
    return requirement ? [{ registration, requirement }] : []
  })
  const municipalities = useQuery({
    ...municipalitiesQueryOptions(),
    enabled:
      Boolean(signedRequest && process) &&
      formulas.some(
        ({ registration }) => registration.municipality_id !== null,
      ),
  }).data
  const items = formulas.map(({ registration }) => ({
    value: registration.id,
    label: formulaLabel(registration),
  }))
  const activeItem =
    items.find(({ value }) => value === selection?.id) ?? items.at(0)
  const otherDocuments = signedRequest
    ? contract.application.filter(
        (requirement) => requirement.type !== signedRequestType,
      )
    : contract.application

  function formulaLabel(registration: Registration) {
    if (
      registration.office_type === 'local_deputy' &&
      registration.election_principle === 'proportional_representation' &&
      registration.list_position !== null
    ) {
      return `Lista A, posición ${registration.list_position}`
    }
    if (!process) return `Fórmula n.º ${registration.id}`

    const territory = registrationTerritory(
      registration,
      process,
      municipalities,
    )
    if (territory.kind === 'district') return `Distrito ${territory.mark}`

    const office = officeLabel(registration.office_type)
    const position =
      registration.list_position === null
        ? ''
        : ` ${registration.list_position}`
    return `${territory.label}, ${office}${position}`
  }

  function uploadField(
    requirement: DocumentRequirement,
    documents: ApplicationDraft['documents'],
    description = requirement.description,
  ) {
    return (
      <ApplicationDocumentUploader
        key={`${requirement.owner_type}-${requirement.owner_id}-${requirement.type}`}
        applicationId={application.id}
        ownerType={requirement.owner_type}
        ownerId={requirement.owner_id}
        type={requirement.type}
        label={requirement.label}
        description={description}
        required={requirement.required}
        requirement={requirement.requirement}
        documents={documents}
        allowedFiles={requirement.allowed_files}
        maxBytes={requirement.max_bytes}
        disabled={!canEdit}
      />
    )
  }

  return (
    <FieldGroup data-sirc-submission-documents="">
      {signedRequest ? (
        <FieldSet className="min-w-0">
          <FieldLegend>
            Solicitud de registro y selección estatutaria
          </FieldLegend>
          <FieldDescription>
            El escrito por separado solo es necesario cuando la solicitud de
            registro no incluye la manifestación de selección estatutaria.
          </FieldDescription>
          {items.length > 1 && activeItem ? (
            <Field>
              <FieldLabel htmlFor={selectorId}>
                Fórmula para la selección estatutaria
              </FieldLabel>
              <Select
                items={items}
                value={activeItem.value}
                onValueChange={(id) => {
                  if (id !== null) {
                    setSelection((previous) => ({
                      id,
                      opened: [
                        ...new Set([
                          ...(previous?.opened ?? []),
                          activeItem.value,
                        ]),
                      ],
                    }))
                  }
                }}
              >
                <SelectTrigger id={selectorId} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectGroup>
                    {items.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          ) : null}
          <FieldGroup className="grid grid-cols-1 items-start gap-4 @2xl/documents:grid-cols-2 [&>:only-child]:col-span-full">
            {uploadField(signedRequest, application.documents)}
            {formulas
              .filter(
                ({ registration }) =>
                  registration.id === activeItem?.value ||
                  selection?.opened.includes(registration.id),
              )
              .map(({ registration, requirement }) => (
                // Conserva el archivo seleccionado o en carga al cambiar de fórmula.
                <div
                  key={registration.id}
                  hidden={registration.id !== activeItem?.value}
                >
                  {uploadField(
                    requirement,
                    registration.documents,
                    items.length === 1 ? activeItem?.label : null,
                  )}
                </div>
              ))}
          </FieldGroup>
        </FieldSet>
      ) : null}
      {otherDocuments.length > 0 ? (
        <FieldGroup className="grid grid-cols-1 items-start gap-4 @2xl/documents:grid-cols-2 [&>:only-child]:col-span-full">
          {otherDocuments.map((requirement) =>
            uploadField(requirement, application.documents),
          )}
        </FieldGroup>
      ) : null}
    </FieldGroup>
  )
}
