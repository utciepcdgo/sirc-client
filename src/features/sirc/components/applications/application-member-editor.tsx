import { useEffect, useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  FileTextIcon,
  FolderSearchIcon,
  LoaderCircleIcon,
  PencilIcon,
  UserRoundCheckIcon,
  UserPlusIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import {
  applicationDraftMutationOptions,
  countriesQueryOptions,
  getCandidateIdentitySuggestion,
  municipalitiesQueryOptions,
} from '#/features/sirc/api/applications.api'
import {
  ApplicationMemberDetailsForm,
  isMemberInformationComplete,
} from '#/features/sirc/components/applications/application-member-details-form'
import { ApplicationMemberDocumentsForm } from '#/features/sirc/components/applications/application-member-documents-form'
import { CountryCombobox } from '#/features/sirc/components/applications/country-combobox'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import {
  officeLabel,
  registrationActorLabel,
  registrationRoleAccess,
  registrationTerritory,
  roleLabel,
} from '#/features/sirc/lib/candidacy-slots'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'

type Registration = ApplicationDraft['registrations'][number]
type MemberRole = Registration['members'][number]['role']

const sexItems = [
  { label: 'MUJER', value: 'female' },
  { label: 'HOMBRE', value: 'male' },
  { label: 'NO BINARIO', value: 'non_binary' },
]

const uppercase = (value: string) => value.toLocaleUpperCase('es-MX')

const candidateIdentitySteps = [
  'Información general',
  'Credencial para votar',
  'Fecha y lugar de nacimiento',
  'Residencia',
  'Candidatura',
] as const

const candidateIdentityLastStep = 2

export function ApplicationMemberEditor({
  application,
  registration,
  process,
  canEdit,
}: {
  application: ApplicationDraft
  registration: Registration
  process: SircProcess
  canEdit: boolean
}) {
  const [activeEditor, setActiveEditor] = useState<{
    role: MemberRole
    mode: 'details' | 'documents'
    initialStep: number
  } | null>(null)
  const activeRole = activeEditor?.role ?? null
  const municipalitiesQuery = useQuery({
    ...municipalitiesQueryOptions(),
    enabled: registration.municipality_id !== null,
  })
  const accesses = registrationRoleAccess(application, registration, process)
  const territory = registrationTerritory(
    registration,
    process,
    municipalitiesQuery.data,
  )
  const actorLabel = registrationActorLabel(application, process)
  const activeMember = activeRole
    ? registration.members.find((item) => item.role === activeRole)
    : undefined

  return (
    <article>
      <div className="flex gap-4 px-5 py-4">
        <div className="w-20 shrink-0 text-center">
          <p
            className={`leading-none font-semibold tracking-tight ${
              territory.kind === 'district'
                ? 'text-3xl tabular-nums'
                : 'mt-1 text-sm break-words'
            }`}
          >
            {territory.mark}
          </p>
          {territory.headName ? (
            <Badge variant="outline" className="mt-2 text-xs">
              {territory.headName}
            </Badge>
          ) : null}
          {registration.list_position ? (
            <p className="mt-1 text-xs text-muted-foreground">
              Pos. {registration.list_position}
            </p>
          ) : null}
        </div>

        <ul className="flex min-w-0 flex-1 flex-col justify-center gap-2.5">
          {accesses.map((access) => {
            const member = registration.members.find(
              (item) => item.role === access.role,
            )
            const isComplete = member
              ? isMemberInformationComplete(member)
              : false
            const statusText =
              member?.person?.full_name ??
              (access.canCapture
                ? 'Pendiente de captura'
                : `Asignado a ${access.assignedPartyName ?? 'otro partido'}`)

            return (
              <li
                key={access.role}
                className="flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    {roleLabel(access.role)}
                  </p>
                  <p className="truncate text-sm font-medium">{statusText}</p>
                </div>

                {member && canEdit && access.canCapture ? (
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-haspopup="dialog"
                      onClick={() =>
                        setActiveEditor({
                          role: access.role,
                          mode: 'details',
                          initialStep: 0,
                        })
                      }
                    >
                      <PencilIcon data-icon="inline-start" />
                      {isComplete ? 'Editar' : 'Completar'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-haspopup="dialog"
                      disabled={!isComplete}
                      onClick={() =>
                        setActiveEditor({
                          role: access.role,
                          mode: 'documents',
                          initialStep: 0,
                        })
                      }
                    >
                      <FileTextIcon data-icon="inline-start" />
                      Documentos
                    </Button>
                  </div>
                ) : !member && canEdit && access.canCapture ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-haspopup="dialog"
                    className="shrink-0"
                    onClick={() =>
                      setActiveEditor({
                        role: access.role,
                        mode: 'details',
                        initialStep: 0,
                      })
                    }
                  >
                    <UserPlusIcon data-icon="inline-start" />
                    Capturar
                  </Button>
                ) : null}
              </li>
            )
          })}
        </ul>

        {!canEdit ? (
          <Button
            variant="outline"
            size="sm"
            className="shrink-0 self-center"
            render={
              <Link
                to="/solicitudes/$applicationId/candidaturas/$registrationId"
                params={{
                  applicationId: String(application.id),
                  registrationId: String(registration.id),
                }}
                preload="intent"
              />
            }
            nativeButton={false}
          >
            <FolderSearchIcon data-icon="inline-start" />
            Ver expediente
          </Button>
        ) : null}
      </div>

      <Dialog
        open={activeEditor !== null}
        onOpenChange={(open) => {
          if (!open) setActiveEditor(null)
        }}
      >
        <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl">
          <DialogHeader className="shrink-0 px-5 py-4 pr-14">
            <DialogTitle>
              {activeRole
                ? activeEditor?.mode === 'documents'
                  ? `Documentos de la candidatura ${roleLabel(activeRole).toLowerCase()}`
                  : `${activeMember ? 'Editar' : 'Capturar'} candidatura ${roleLabel(activeRole).toLowerCase()}`
                : 'Candidatura'}
            </DialogTitle>
            <DialogDescription className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium text-foreground">
                {officeLabel(registration.office_type)}
                {registration.list_position
                  ? ` · posición ${registration.list_position}`
                  : ''}
              </span>
              <span aria-hidden="true">·</span>
              <span>{territory.label}</span>
              {territory.headName ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{territory.headName}</span>
                </>
              ) : null}
              <span aria-hidden="true">·</span>
              <span>{actorLabel}</span>
            </DialogDescription>
          </DialogHeader>

          {activeRole ? (
            activeMember && activeEditor?.mode === 'documents' ? (
              <ApplicationMemberDocumentsForm
                key={`documents-${activeRole}-${activeMember.id}`}
                application={application}
                registration={registration}
                member={activeMember}
                process={process}
                onClose={() => setActiveEditor(null)}
              />
            ) : activeMember ? (
              <ApplicationMemberDetailsForm
                key={`${activeRole}-${activeMember.id}`}
                application={application}
                registration={registration}
                member={activeMember}
                process={process}
                initialStep={activeEditor?.initialStep}
                onCancel={() => setActiveEditor(null)}
                onSaved={() => setActiveEditor(null)}
              />
            ) : (
              <CandidateIdentityForm
                key={activeRole}
                application={application}
                registration={registration}
                role={activeRole}
                onCancel={() => setActiveEditor(null)}
                onSaved={() =>
                  setActiveEditor({
                    role: activeRole,
                    mode: 'details',
                    initialStep: 3,
                  })
                }
              />
            )
          ) : null}
        </DialogContent>
      </Dialog>
    </article>
  )
}

function CandidateIdentityForm({
  application,
  registration,
  role,
  onCancel,
  onSaved,
}: {
  application: ApplicationDraft
  registration: Registration
  role: MemberRole
  onCancel: () => void
  onSaved: () => void
}) {
  const queryClient = useQueryClient()
  const countriesQuery = useQuery(countriesQueryOptions())
  const [step, setStep] = useState(0)
  const [identitySuggestion, setIdentitySuggestion] =
    useState<Awaited<ReturnType<typeof getCandidateIdentitySuggestion>>>(null)
  const [requestError, setRequestError] = useState<unknown>(null)
  const draftMutation = useMutation(
    applicationDraftMutationOptions(queryClient),
  )
  const identitySuggestionMutation = useMutation({
    mutationFn: getCandidateIdentitySuggestion,
  })
  const isPending = draftMutation.isPending
  const today = new Date().toISOString().slice(0, 10)

  const form = useForm({
    defaultValues: {
      paternalSurname: '',
      maternalSurname: '',
      givenNames: '',
      occupation: '',
      curp: '',
      sex: '' as '' | 'female' | 'male' | 'non_binary',
      birthCountryId: '',
      birthStateName: '',
      birthMunicipalityName: '',
      birthDate: '',
      electorKey: '',
      voterCic: '',
      voterOcr: '',
      voterSection: '',
      voterIssueYear: '',
    },
    onSubmit: async ({ value }) => {
      setRequestError(null)

      try {
        await draftMutation.mutateAsync({
          applicationId: application.id,
          payload: {
            lock_version: application.lock_version,
            registrations: [
              {
                id: registration.id,
                election_id: registration.electoral_contest_id,
                registration_modality: registration.registration_modality,
                office_type: registration.office_type,
                electoral_district_id: registration.electoral_district_id,
                municipality_id: registration.municipality_id,
                sponsoring_party_id: registration.sponsoring_party_id,
                proportional_list_id: registration.proportional_list_id,
                list_position: registration.list_position,
                claimed_affirmative_action_category_id:
                  registration.claimed_affirmative_action_category_id,
                members: [
                  {
                    person: {
                      given_names: value.givenNames,
                      paternal_surname: value.paternalSurname,
                      maternal_surname: value.maternalSurname || null,
                      birth_date: value.birthDate,
                      birth_country_id: Number(value.birthCountryId),
                      birth_state_name: value.birthStateName,
                      birth_municipality_name: value.birthMunicipalityName,
                      parity_gender: value.sex as
                        'female' | 'male' | 'non_binary',
                      curp: value.curp,
                      elector_key: value.electorKey,
                      voter_cic: value.voterCic || null,
                      voter_ocr: value.voterOcr || null,
                      voter_section: value.voterSection || null,
                      voter_issue_year: value.voterIssueYear
                        ? Number(value.voterIssueYear)
                        : null,
                    },
                    role,
                    seeks_consecutive_election: false,
                    details: { occupation: value.occupation },
                  },
                ],
              },
            ],
          },
        })

        toast.success(`${roleLabel(role)} integrado a la candidatura.`)
        onSaved()
      } catch (error) {
        setRequestError(error)
      }
    },
  })

  useEffect(() => {
    if (form.getFieldValue('birthCountryId')) return
    const mexico = countriesQuery.data?.find(
      (country) => country.alpha3 === 'MEX',
    )
    if (mexico) form.setFieldValue('birthCountryId', String(mexico.id))
  }, [countriesQuery.data, form])

  type TextName =
    | 'paternalSurname'
    | 'maternalSurname'
    | 'givenNames'
    | 'occupation'
    | 'curp'
    | 'birthStateName'
    | 'birthMunicipalityName'
    | 'electorKey'
    | 'voterCic'
    | 'voterOcr'
    | 'voterSection'
    | 'voterIssueYear'

  async function lookForSavedIdentity(identifiers: {
    curp?: string
    elector_key?: string
  }) {
    try {
      const suggestion = await identitySuggestionMutation.mutateAsync({
        applicationId: application.id,
        registrationId: registration.id,
        identifiers,
      })
      setIdentitySuggestion(suggestion)
    } catch {
      setIdentitySuggestion(null)
    }
  }

  function useSavedIdentity() {
    if (!identitySuggestion) return

    form.setFieldValue('givenNames', identitySuggestion.given_names)
    form.setFieldValue('paternalSurname', identitySuggestion.paternal_surname)
    form.setFieldValue(
      'maternalSurname',
      identitySuggestion.maternal_surname ?? '',
    )
    form.setFieldValue('birthDate', identitySuggestion.birth_date)
    form.setFieldValue(
      'birthCountryId',
      String(identitySuggestion.birth_country_id),
    )
    form.setFieldValue(
      'birthStateName',
      identitySuggestion.birth_state_name ?? '',
    )
    form.setFieldValue(
      'birthMunicipalityName',
      identitySuggestion.birth_municipality_name ?? '',
    )
    form.setFieldValue('sex', identitySuggestion.parity_gender)
    form.setFieldValue('curp', identitySuggestion.curp)
    form.setFieldValue('electorKey', identitySuggestion.elector_key)
    form.setFieldValue('voterCic', identitySuggestion.voter_cic ?? '')
    form.setFieldValue('voterOcr', identitySuggestion.voter_ocr ?? '')
    form.setFieldValue('voterSection', identitySuggestion.voter_section ?? '')
    form.setFieldValue(
      'voterIssueYear',
      identitySuggestion.voter_issue_year
        ? String(identitySuggestion.voter_issue_year)
        : '',
    )
    setIdentitySuggestion(null)
    toast.success('Datos de identidad completados.')
  }

  function TextField({
    name,
    label,
    required = false,
    uppercaseValue = true,
    digitsOnly = false,
    ...inputProps
  }: {
    name: TextName
    label: string
    required?: boolean
    uppercaseValue?: boolean
    digitsOnly?: boolean
  } & Omit<React.ComponentProps<typeof Input>, 'id' | 'name' | 'value'>) {
    return (
      <form.Field
        name={name}
        validators={{
          onSubmit: ({ value }) => {
            if (required && !value.trim()) return `${label}: dato obligatorio.`
            if (
              name === 'curp' &&
              value &&
              !/^[A-Z][AEIOU][A-Z]{2}[0-9]{6}[HMX][A-Z]{5}[A-Z0-9][0-9]$/.test(
                value,
              )
            ) {
              return 'La CURP debe tener una estructura válida de 18 caracteres.'
            }
            if (
              name === 'electorKey' &&
              value &&
              !/^[A-Z0-9]{18}$/.test(value)
            ) {
              return 'La clave de elector debe contener 18 letras o números.'
            }
            if (name === 'voterCic' && value && !/^[0-9]{9}$/.test(value)) {
              return 'El CIC debe contener 9 dígitos.'
            }
            if (name === 'voterOcr' && value && !/^[0-9]{12,13}$/.test(value)) {
              return 'El OCR debe contener 12 o 13 dígitos.'
            }
            if (name === 'voterSection' && value && !/^[0-9]{4}$/.test(value)) {
              return 'La sección debe contener 4 dígitos.'
            }
            if (
              name === 'voterIssueYear' &&
              value &&
              (!/^[0-9]{4}$/.test(value) ||
                Number(value) < 1991 ||
                Number(value) > new Date().getFullYear())
            ) {
              return 'El año de emisión debe estar entre 1991 y el año actual.'
            }
            return undefined
          },
        }}
      >
        {(field) => (
          <Field data-invalid={!field.state.meta.isValid}>
            <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
            <Input
              {...inputProps}
              id={field.name}
              name={field.name}
              value={field.state.value}
              aria-invalid={!field.state.meta.isValid}
              spellCheck={false}
              onBlur={() => {
                field.handleBlur()
                if (
                  name === 'curp' &&
                  /^[A-Z][AEIOU][A-Z]{2}[0-9]{6}[HMX][A-Z]{5}[A-Z0-9][0-9]$/.test(
                    field.state.value,
                  )
                ) {
                  void lookForSavedIdentity({ curp: field.state.value })
                }
              }}
              onChange={(event) => {
                const nextValue = digitsOnly
                  ? event.target.value.replace(/\D/g, '')
                  : uppercaseValue
                    ? uppercase(event.target.value)
                    : event.target.value
                field.handleChange(nextValue)
                if (name === 'curp') setIdentitySuggestion(null)
              }}
            />
            {name === 'curp' && identitySuggestion ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={useSavedIdentity}
              >
                <UserRoundCheckIcon data-icon="inline-start" />
                Usar datos guardados
              </Button>
            ) : null}
            <FieldError>{field.state.meta.errors.map(String)}</FieldError>
          </Field>
        )}
      </form.Field>
    )
  }

  return (
    <div className="min-h-0 overflow-y-auto border-t bg-muted/20 px-5 py-5">
      <form
        className="mx-auto flex max-w-5xl flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          void form.handleSubmit()
        }}
      >
        <ApiErrorAlert error={requestError ?? countriesQuery.error} />

        <FormStepIndicator steps={candidateIdentitySteps} currentStep={step} />

        <p className="text-xs text-muted-foreground">
          La información se guardará en la solicitud al terminar esta
          integración. Por seguridad, no se conserva una copia en el navegador.
        </p>

        <FieldSet hidden={step !== 0}>
          <FieldLegend>Información general</FieldLegend>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <TextField
                name="paternalSurname"
                label="Primer apellido"
                required
              />
              <TextField name="maternalSurname" label="Segundo apellido" />
              <TextField name="givenNames" label="Nombre(s)" required />
              <TextField name="occupation" label="Ocupación" required />
              <TextField
                name="curp"
                label="CURP"
                minLength={18}
                maxLength={18}
                required
                autoComplete="off"
              />
              <form.Field
                name="sex"
                validators={{
                  onSubmit: ({ value }) =>
                    value ? undefined : 'Falta el sexo.',
                }}
              >
                {(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor={field.name}>Sexo</FieldLabel>
                    <Select
                      items={sexItems}
                      value={field.state.value}
                      onValueChange={(value) => field.handleChange(value ?? '')}
                    >
                      <SelectTrigger id={field.name} className="w-full">
                        <SelectValue placeholder="Sin selección" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {sexItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldError>
                      {field.state.meta.errors.map(String)}
                    </FieldError>
                  </Field>
                )}
              </form.Field>
            </div>
          </FieldGroup>
        </FieldSet>

        <FieldSet hidden={step !== 2}>
          <FieldLegend>Fecha y lugar de nacimiento</FieldLegend>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <form.Field
                name="birthCountryId"
                validators={{
                  onSubmit: ({ value }) =>
                    value ? undefined : 'Falta el país de nacimiento.',
                }}
              >
                {(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor={field.name}>
                      País de nacimiento
                    </FieldLabel>
                    <CountryCombobox
                      id={field.name}
                      countries={countriesQuery.data ?? []}
                      value={field.state.value}
                      onValueChange={field.handleChange}
                      invalid={!field.state.meta.isValid}
                      loading={countriesQuery.isPending}
                    />
                    <FieldError>
                      {field.state.meta.errors.map(String)}
                    </FieldError>
                  </Field>
                )}
              </form.Field>
              <TextField
                name="birthStateName"
                label="Estado de nacimiento"
                required
              />
              <TextField
                name="birthMunicipalityName"
                label="Municipio de nacimiento"
                required
              />
              <form.Field
                name="birthDate"
                validators={{
                  onSubmit: ({ value }) =>
                    !value
                      ? 'Captura la fecha de nacimiento.'
                      : value >= today
                        ? 'La fecha debe ser anterior a hoy.'
                        : undefined,
                }}
              >
                {(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor={field.name}>
                      Fecha de nacimiento
                    </FieldLabel>
                    <Input
                      id={field.name}
                      type="date"
                      max={today}
                      value={field.state.value}
                      aria-invalid={!field.state.meta.isValid}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                    <FieldError>
                      {field.state.meta.errors.map(String)}
                    </FieldError>
                  </Field>
                )}
              </form.Field>
            </div>
          </FieldGroup>
        </FieldSet>

        <FieldSet hidden={step !== 1}>
          <FieldLegend>Credencial para votar</FieldLegend>
          <FieldDescription>
            CIC, OCR, sección y año de emisión son opcionales.
          </FieldDescription>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <TextField
                name="electorKey"
                label="Clave de elector"
                minLength={18}
                maxLength={18}
                required
                autoComplete="off"
              />
              <TextField
                name="voterCic"
                label="CIC"
                inputMode="numeric"
                maxLength={9}
                digitsOnly
              />
              <TextField
                name="voterOcr"
                label="OCR"
                inputMode="numeric"
                maxLength={13}
                digitsOnly
              />
              <TextField
                name="voterSection"
                label="Sección"
                inputMode="numeric"
                maxLength={4}
                digitsOnly
              />
              <TextField
                name="voterIssueYear"
                label="Año de emisión"
                inputMode="numeric"
                maxLength={4}
                uppercaseValue={false}
                digitsOnly
              />
            </div>
          </FieldGroup>
        </FieldSet>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cerrar
            </Button>
            {step > 0 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep((current) => Math.max(current - 1, 0))}
              >
                <ChevronLeftIcon data-icon="inline-start" />
                Anterior
              </Button>
            ) : null}
          </div>
          {step < candidateIdentityLastStep ? (
            <Button
              type="button"
              onClick={() =>
                setStep((current) =>
                  Math.min(current + 1, candidateIdentityLastStep),
                )
              }
            >
              Continuar
              <ChevronRightIcon data-icon="inline-end" />
            </Button>
          ) : (
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <LoaderCircleIcon
                  className="animate-spin"
                  data-icon="inline-start"
                />
              ) : (
                <UserPlusIcon data-icon="inline-start" />
              )}
              Integrar y continuar
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}

function FormStepIndicator({
  steps,
  currentStep,
}: {
  steps: ReadonlyArray<string>
  currentStep: number
}) {
  return (
    <nav aria-label="Progreso de captura">
      <ol className="grid gap-2 sm:grid-cols-5">
        {steps.map((label, index) => (
          <li key={label} className="min-w-0">
            <Badge
              variant={index === currentStep ? 'default' : 'outline'}
              className="w-full justify-start truncate"
              aria-current={index === currentStep ? 'step' : undefined}
            >
              {index + 1}. {label}
            </Badge>
          </li>
        ))}
      </ol>
    </nav>
  )
}
