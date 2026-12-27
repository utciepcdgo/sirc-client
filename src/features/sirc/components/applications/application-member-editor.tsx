import { useEffect, useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  FileTextIcon,
  FolderSearchIcon,
  LoaderCircleIcon,
  PencilIcon,
  UserRoundCheckIcon,
  UserPlusIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'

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
import { ApplicationMemberDetailsForm } from '#/features/sirc/components/applications/application-member-details-form'
import { ApplicationMemberDocumentsForm } from '#/features/sirc/components/applications/application-member-documents-form'
import { ApplicationDraftRegistrationActions } from '#/features/sirc/components/applications/application-draft-registration-actions'
import { CivilPlaceFields } from '#/features/sirc/components/applications/civil-place-fields'
import { CountryCombobox } from '#/features/sirc/components/applications/country-combobox'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import {
  captureStateLabels,
  memberCaptureState,
} from '#/features/sirc/lib/candidacy-capture'
import type { CaptureState } from '#/features/sirc/lib/candidacy-capture'
import {
  candidacyContextLabel,
  registrationRoleAccess,
  registrationTerritory,
  roleLabel,
} from '#/features/sirc/lib/candidacy-slots'
import { missingFieldMessage } from '#/features/sirc/lib/missing-field-message'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'
import { cn } from '#/lib/utils'
import {
  identityStepErrors,
  identityStepFields,
} from '#/features/sirc/lib/identity-step-validation'

type Registration = ApplicationDraft['registrations'][number]
type MemberRole = Registration['members'][number]['role']

const sexItems = [
  { label: 'MUJER', value: 'female' },
  { label: 'HOMBRE', value: 'male' },
  { label: 'PERSONA NO BINARIA', value: 'non_binary' },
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
  canRemoveRegistration,
  canAccessSharedDocuments,
  canViewDossier,
  onOpen,
}: {
  application: ApplicationDraft
  registration: Registration
  process: SircProcess
  canEdit: boolean
  canRemoveRegistration: boolean
  canAccessSharedDocuments: boolean
  canViewDossier: boolean
  onOpen: () => void
}) {
  const [activeEditor, setActiveEditor] = useState<{
    role: MemberRole
    mode: 'details' | 'documents'
    initialStep: number
  } | null>(null)
  const municipalitiesQuery = useQuery({
    ...municipalitiesQueryOptions(),
    enabled: registration.municipality_id !== null,
  })
  const accesses = registrationRoleAccess(application, registration, process)
  const activeRole =
    canEdit &&
    accesses.some(
      ({ role, canCapture }) => canCapture && role === activeEditor?.role,
    )
      ? (activeEditor?.role ?? null)
      : null
  const territory = registrationTerritory(
    registration,
    process,
    municipalitiesQuery.data,
  )
  const demarcation =
    territory.kind === 'district'
      ? [`Distrito ${territory.mark}`, territory.headName]
          .filter(Boolean)
          .join(', ')
      : territory.label
  const postulation =
    territory.kind === 'list'
      ? ''
      : candidacyContextLabel(
          registration.office_type,
          registration.election_principle,
          territory.kind === 'district',
          registration.list_position,
        )
  const activeMember = activeRole
    ? registration.members.find((item) => item.role === activeRole)
    : undefined

  function openEditor(role: MemberRole, mode: 'details' | 'documents') {
    onOpen()
    setActiveEditor({ role, mode, initialStep: 0 })
  }

  return (
    <article id={`candidatura-${registration.id}`} className="scroll-mt-20">
      <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:block sm:w-24">
          {territory.kind === 'list' ? (
            <p className="mb-1 text-xs text-muted-foreground">
              {territory.markLabel}
            </p>
          ) : null}
          <p
            className={`leading-none font-semibold tracking-tight ${
              territory.kind === 'district' || territory.kind === 'list'
                ? 'text-xl tabular-nums'
                : 'mt-1 text-sm break-words'
            }`}
          >
            {territory.mark}
          </p>
          {territory.headName ? (
            <p className="text-xs text-muted-foreground sm:mt-1">
              {territory.headName}
            </p>
          ) : null}
          {registration.list_position && territory.kind !== 'list' ? (
            <p className="mt-1 text-xs text-muted-foreground">
              Pos. {registration.list_position}
            </p>
          ) : null}
        </div>

        <ul className="flex min-w-0 flex-1 flex-wrap gap-x-8 gap-y-3">
          {accesses.map((access) => {
            const member =
              canViewDossier || access.canCapture
                ? registration.members.find((item) => item.role === access.role)
                : undefined
            const state = memberCaptureState(member)
            const name = member?.person?.full_name
            const label = roleLabel(access.role)
            const subject = `${label.toLocaleLowerCase('es-MX')}, ${demarcation}`

            return (
              <li
                key={access.role}
                className="flex min-w-0 flex-1 basis-64 flex-wrap items-center justify-between gap-x-3 gap-y-2"
              >
                <div className="min-w-32 flex-1">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  {name ? (
                    <p className="text-sm font-medium break-words">{name}</p>
                  ) : null}
                  {!access.canCapture ? (
                    name ? null : (
                      <p className="text-sm">
                        {`Asignado a ${access.assignedPartyName ?? 'otro partido'}`}
                      </p>
                    )
                  ) : canEdit || !member ? (
                    <CaptureStateLabel state={state} />
                  ) : null}
                </div>

                {canEdit && access.canCapture ? (
                  <div className="flex shrink-0 items-center gap-1.5">
                    {state === 'complete' ? (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-haspopup="dialog"
                          aria-label={`Editar ${subject}`}
                          title="Editar"
                          onClick={() => openEditor(access.role, 'details')}
                        >
                          <PencilIcon />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          aria-haspopup="dialog"
                          aria-label={`Documentos: ${subject}`}
                          onClick={() => openEditor(access.role, 'documents')}
                        >
                          <FileTextIcon data-icon="inline-start" />
                          Documentos
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        aria-haspopup="dialog"
                        aria-label={`${member ? 'Completar' : 'Capturar'} ${subject}`}
                        onClick={() => openEditor(access.role, 'details')}
                      >
                        {member ? (
                          <PencilIcon data-icon="inline-start" />
                        ) : (
                          <UserPlusIcon data-icon="inline-start" />
                        )}
                        {member ? 'Completar' : 'Capturar'}
                      </Button>
                    )}
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>

        {registration.supersedes && canViewDossier ? (
          <Button
            variant="outline"
            size="sm"
            className="shrink-0 self-start sm:self-center"
            render={
              <Link
                to="/solicitudes/$applicationId/candidaturas/$registrationId"
                params={{
                  applicationId: String(
                    registration.supersedes.registration_application_id,
                  ),
                  registrationId: String(registration.supersedes.id),
                }}
                preload="intent"
              />
            }
            nativeButton={false}
          >
            <FolderSearchIcon data-icon="inline-start" />
            Candidatura anterior
          </Button>
        ) : null}
        {canRemoveRegistration ||
        (canEdit &&
          registration.is_data_correction &&
          accesses.some((access) => access.canCapture)) ? (
          <ApplicationDraftRegistrationActions
            applicationId={application.id}
            registrationId={registration.id}
            lockVersion={application.lock_version}
            label={[demarcation, postulation].filter(Boolean).join(' · ')}
            isSubstitution={registration.registration_type === 'substitution'}
          />
        ) : null}
        {!canEdit && canViewDossier ? (
          <Button
            variant="outline"
            size="sm"
            className="shrink-0 self-start sm:self-center"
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
        open={activeRole !== null}
        onOpenChange={(open) => {
          if (!open) setActiveEditor(null)
        }}
      >
        <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl">
          <DialogHeader className="shrink-0 gap-4 px-5 py-4 pr-14 text-left">
            <div className="flex min-w-0 flex-col gap-1">
              <DialogTitle>
                {activeRole
                  ? activeEditor?.mode === 'documents'
                    ? `Documentos: ${roleLabel(activeRole).toLowerCase()}`
                    : `${activeMember ? 'Editar' : 'Capturar'} ${roleLabel(activeRole).toLowerCase()}`
                  : 'Candidatura'}
              </DialogTitle>
              <DialogDescription className="break-words">
                {demarcation}
                {postulation ? ` · ${postulation}` : ''}
              </DialogDescription>
            </div>
          </DialogHeader>

          {activeRole ? (
            activeMember && activeEditor?.mode === 'documents' ? (
              <ApplicationMemberDocumentsForm
                key={`documents-${activeRole}-${activeMember.id}`}
                application={application}
                registration={registration}
                member={activeMember}
                process={process}
                canAccessSharedDocuments={canAccessSharedDocuments}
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
                allowIdentitySuggestion={canViewDossier}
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

const captureStateIcons = {
  missing: CircleDashedIcon,
  incomplete: CircleAlertIcon,
  complete: CircleCheckIcon,
}

function CaptureStateLabel({ state }: { state: CaptureState }) {
  const Icon = captureStateIcons[state]

  return (
    <p
      className={cn(
        'flex items-center gap-1 text-xs',
        state === 'incomplete' ? 'text-warning' : 'text-muted-foreground',
      )}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {captureStateLabels[state]}
    </p>
  )
}

function CandidateIdentityForm({
  application,
  registration,
  role,
  allowIdentitySuggestion,
  onCancel,
  onSaved,
}: {
  application: ApplicationDraft
  registration: Registration
  role: MemberRole
  allowIdentitySuggestion: boolean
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
  const today = format(new Date(), 'yyyy-MM-dd')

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

        toast.success(`${roleLabel(role)} agregada a la candidatura.`)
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

  function validateStep(target: number) {
    const errors = identityStepErrors(form.state.values, target, today)
    for (const name of identityStepFields[target] ?? []) {
      form.setFieldMeta(name, (meta) => ({
        ...meta,
        isTouched: true,
        errorMap: { ...meta.errorMap, onSubmit: errors[name] },
      }))
    }
    if (Object.keys(errors).length) {
      setStep(target)
      setRequestError(new Error(Object.values(errors).join(' ')))
      return false
    }
    setRequestError(null)
    return true
  }

  async function submitIdentity() {
    if (isPending) return
    for (let target = 0; target <= candidateIdentityLastStep; target++) {
      if (!validateStep(target)) return
    }
    await form.handleSubmit()
  }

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
    if (!allowIdentitySuggestion) return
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
            if (required && !value.trim()) return missingFieldMessage(name)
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
        noValidate
        className="mx-auto flex max-w-5xl flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          if (step < candidateIdentityLastStep) {
            if (validateStep(step)) setStep((current) => current + 1)
          } else {
            void submitIdentity()
          }
        }}
      >
        <ApiErrorAlert error={requestError ?? countriesQuery.error} />

        <FormStepIndicator steps={candidateIdentitySteps} currentStep={step} />

        <p className="text-xs text-muted-foreground">
          «Integrar y continuar» guarda los datos de los primeros tres pasos.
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
                      onValueChange={(value) => {
                        if (value !== field.state.value) {
                          field.handleChange(value)
                          form.setFieldValue('birthStateName', '')
                          form.setFieldValue('birthMunicipalityName', '')
                        }
                      }}
                      invalid={!field.state.meta.isValid}
                      loading={countriesQuery.isPending}
                    />
                    <FieldError>
                      {field.state.meta.errors.map(String)}
                    </FieldError>
                  </Field>
                )}
              </form.Field>
              <form.Field
                name="birthStateName"
                validators={{
                  onSubmit: ({ value }) =>
                    value.trim()
                      ? undefined
                      : 'Falta el estado, provincia o región de nacimiento.',
                }}
              >
                {(stateField) => (
                  <form.Field
                    name="birthMunicipalityName"
                    validators={{
                      onSubmit: ({ value }) =>
                        value.trim()
                          ? undefined
                          : 'Falta el municipio, ciudad o localidad de nacimiento.',
                    }}
                  >
                    {(municipalityField) => (
                      <form.Subscribe
                        selector={(state) => state.values.birthCountryId}
                      >
                        {(countryId) => (
                          <CivilPlaceFields
                            stateField={stateField}
                            municipalityField={municipalityField}
                            foreign={Boolean(
                              countriesQuery.data?.some(
                                (country) =>
                                  String(country.id) === countryId &&
                                  country.alpha3 !== 'MEX',
                              ),
                            )}
                          />
                        )}
                      </form.Subscribe>
                    )}
                  </form.Field>
                )}
              </form.Field>
              <form.Field
                name="birthDate"
                validators={{
                  onSubmit: ({ value }) =>
                    !value
                      ? 'Falta la fecha de nacimiento.'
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
              onClick={() => {
                if (validateStep(step)) setStep((current) => current + 1)
              }}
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
