import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CalendarDaysIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LoaderCircleIcon,
  SaveIcon,
} from 'lucide-react'
import {
  format,
  isBefore,
  isValid,
  parseISO,
  startOfToday,
  subYears,
} from 'date-fns'
import { es } from 'date-fns/locale'
import { toast } from 'sonner'

import { Button } from '#/components/ui/button'
import { Badge } from '#/components/ui/badge'
import { Calendar } from '#/components/ui/calendar'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { Switch } from '#/components/ui/switch'
import {
  applicationDraftMutationOptions,
  applicationFormSchemaQueryOptions,
  countriesQueryOptions,
  municipalitiesQueryOptions,
  updateCandidateIdentity,
} from '#/features/sirc/api/applications.api'
import { CivilPlaceFields } from '#/features/sirc/components/applications/civil-place-fields'
import { CountryCombobox } from '#/features/sirc/components/applications/country-combobox'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import { residenceDuration } from '#/features/sirc/lib/residence-duration'
import { normalizeDateOnly } from '#/features/sirc/lib/date-only'
import { getEditingIdentity } from '#/features/sirc/api/editing-identity.api'
import { missingFieldMessage } from '#/features/sirc/lib/missing-field-message'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'
import {
  captureFieldSteps,
  fieldAria,
  fieldDescriptionId,
  fieldErrorId,
  fieldErrorMessage,
  firstErrorStep,
  focusFirstError,
  hasUnsavedChanges,
  mergeSavedValues,
  requestErrorMessage,
  serverFieldErrors,
} from '#/features/sirc/lib/capture-form'
import type { ServerFieldErrors } from '#/features/sirc/lib/capture-form'
import { CaptureTextField } from '#/features/sirc/components/applications/capture-text-field'
import { UnsavedNavigationGuard } from '#/features/sirc/components/applications/unsaved-changes'
import type { UnsavedCheckRef } from '#/features/sirc/components/applications/unsaved-changes'

type Registration = ApplicationDraft['registrations'][number]
type Member = Registration['members'][number]

const sexItems = [
  { label: 'MUJER', value: 'female' },
  { label: 'HOMBRE', value: 'male' },
  { label: 'PERSONA NO BINARIA', value: 'non_binary' },
]

const uppercase = (value: string) => value.toLocaleUpperCase('es-MX')
const isIsoCalendarDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value))

const formSteps = [
  'Información general',
  'Credencial para votar',
  'Fecha y lugar de nacimiento',
  'Residencia',
  'Candidatura',
] as const

export function ApplicationMemberDetailsForm({
  application,
  registration,
  member,
  process,
  initialStep = 0,
  unsavedCheckRef,
  onCancel,
  onSaved,
}: {
  application: ApplicationDraft
  registration: Registration
  member: Member
  process: SircProcess
  initialStep?: number
  unsavedCheckRef: UnsavedCheckRef
  onCancel: () => void
  onSaved: () => void
}) {
  const queryClient = useQueryClient()
  const [step, setStep] = useState(Math.min(Math.max(initialStep, 0), 4))
  const [lockVersion, setLockVersion] = useState(application.lock_version)
  const [requestError, setRequestError] = useState<unknown>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [serverErrors, setServerErrors] = useState<ServerFieldErrors>({})
  const [focusRequest, setFocusRequest] = useState(0)
  const [identityLoaded, setIdentityLoaded] = useState(false)
  const [identityLoading, setIdentityLoading] = useState(true)
  const [identityLoadAttempt, setIdentityLoadAttempt] = useState(0)
  const [residenceCalendarOpen, setResidenceCalendarOpen] = useState(false)
  const draftMutation = useMutation(
    applicationDraftMutationOptions(queryClient),
  )
  const identityMutation = useMutation({ mutationFn: updateCandidateIdentity })
  const schemaQuery = useQuery(
    applicationFormSchemaQueryOptions({
      processId: process.id,
      electionId: registration.electoral_contest_id,
      registrationModality: registration.registration_modality,
      officeType: registration.office_type,
      electoralDistrictId: registration.electoral_district_id,
      municipalityId: registration.municipality_id,
      allianceId: application.alliance_id,
      listPosition: registration.list_position,
      memberRole: member.role,
    }),
  )
  const countriesQuery = useQuery(countriesQueryOptions())
  const municipalitiesQuery = useQuery(municipalitiesQueryOptions())
  const details = member.details
  const person = member.person
  const selectedAction =
    member.affirmative_actions.find(
      (item) =>
        item.affirmative_action_category_id ===
        registration.claimed_affirmative_action_category_id,
    ) ?? member.affirmative_actions.at(0)
  const previousPeriod =
    typeof member.previous_election_data?.period === 'string'
      ? member.previous_election_data.period
      : ''

  const form = useForm({
    defaultValues: {
      paternalSurname: person?.paternal_surname ?? '',
      maternalSurname: person?.maternal_surname ?? '',
      givenNames: person?.given_names ?? '',
      occupation: details?.occupation ?? '',
      curp: '',
      sex: person?.parity_gender ?? '',
      birthCountryId: person?.birth_country_id
        ? String(person.birth_country_id)
        : '',
      birthStateName: person?.birth_state_name ?? '',
      birthMunicipalityName: person?.birth_municipality_name ?? '',
      birthDate: normalizeDateOnly(person?.birth_date ?? ''),
      electorKey: '',
      voterCic: '',
      voterOcr: '',
      voterSection: person?.voter_section ?? '',
      voterIssueYear: person?.voter_issue_year
        ? String(person.voter_issue_year)
        : '',
      addressStateName: details?.address_state_name ?? '',
      addressMunicipalityId: details?.address_municipality_id
        ? String(details.address_municipality_id)
        : '',
      addressMunicipalityName: details?.address_municipality_name ?? '',
      addressStreet: details?.address_street ?? '',
      addressNeighborhood: details?.address_neighborhood ?? '',
      addressExteriorNumber: details?.address_exterior_number ?? '',
      addressInteriorNumber: details?.address_interior_number ?? '',
      residenceStartedOn: normalizeDateOnly(
        details?.residence_started_on ?? '',
      ),
      measureId: selectedAction
        ? String(selectedAction.affirmative_action_category_id)
        : 'none',
      genderId: selectedAction?.gender_id
        ? String(selectedAction.gender_id)
        : '',
      ballotNickname: details?.ballot_nickname ?? '',
      seeksConsecutiveElection: member.seeks_consecutive_election,
      previousElectionPeriod: previousPeriod,
    },
    onSubmitInvalid: () => setFocusRequest((current) => current + 1),
    onSubmit: async ({ value }) => {
      if (!person || !identityLoaded) return
      setRequestError(null)
      setServerErrors({})
      let ownActionIndex = 0
      try {
        const canUpdateIdentity =
          value.givenNames.trim() !== '' &&
          value.paternalSurname.trim() !== '' &&
          value.sex !== '' &&
          value.birthCountryId !== '' &&
          value.birthStateName.trim() !== '' &&
          value.birthMunicipalityName.trim() !== '' &&
          isIsoCalendarDate(value.birthDate)

        if (canUpdateIdentity) {
          await identityMutation.mutateAsync({
            personId: person.id,
            payload: {
              application_id: application.id,
              given_names: value.givenNames,
              paternal_surname: value.paternalSurname,
              maternal_surname: value.maternalSurname || null,
              birth_date: value.birthDate,
              birth_country_id: Number(value.birthCountryId),
              birth_state_name: value.birthStateName,
              birth_municipality_name: value.birthMunicipalityName,
              parity_gender: value.sex as 'female' | 'male' | 'non_binary',
              curp: value.curp || null,
              elector_key: value.electorKey || null,
              voter_cic: value.voterCic || null,
              voter_ocr: value.voterOcr || null,
              voter_section: value.voterSection || null,
              voter_issue_year: value.voterIssueYear
                ? Number(value.voterIssueYear)
                : null,
            },
          })
        }

        const measureId =
          value.measureId === 'none' ? null : Number(value.measureId)
        const genderId = value.genderId ? Number(value.genderId) : null
        const previousMeasureId =
          selectedAction?.affirmative_action_category_id ?? null
        const savingCandidacy = step === formSteps.length - 1
        const measureChanged =
          savingCandidacy && measureId !== previousMeasureId
        const declarationChanged =
          measureChanged ||
          (savingCandidacy &&
            measureId !== null &&
            genderId !== (selectedAction?.gender_id ?? null))
        const otherActions = member.affirmative_actions.filter(
          (action) =>
            action.affirmative_action_category_id !== previousMeasureId &&
            action.affirmative_action_category_id !== measureId,
        )
        ownActionIndex = otherActions.length
        const otherMemberAction = registration.members
          .filter((entry) => entry.id !== member.id)
          .flatMap((entry) => entry.affirmative_actions)
          .at(0)
        const updatedDraft = await draftMutation.mutateAsync({
          applicationId: application.id,
          payload: {
            lock_version: lockVersion,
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
                ...(measureChanged
                  ? {
                      claimed_affirmative_action_category_id:
                        measureId ??
                        otherActions.at(0)?.affirmative_action_category_id ??
                        otherMemberAction?.affirmative_action_category_id ??
                        null,
                    }
                  : {}),
                members: [
                  {
                    id: member.id,
                    candidate_person_id: member.candidate_person_id,
                    role: member.role,
                    seeks_consecutive_election: value.seeksConsecutiveElection,
                    previous_election_data: value.seeksConsecutiveElection
                      ? { period: value.previousElectionPeriod }
                      : null,
                    ...(declarationChanged
                      ? {
                          affirmative_actions: [
                            ...otherActions.map((action) => ({
                              affirmative_action_category_id:
                                action.affirmative_action_category_id,
                              gender_id: action.gender_id ?? null,
                              evidence_document_id:
                                action.evidence_document_id ?? null,
                            })),
                            ...(measureId
                              ? [
                                  {
                                    affirmative_action_category_id: measureId,
                                    gender_id: genderId,
                                    evidence_document_id: measureChanged
                                      ? null
                                      : (selectedAction?.evidence_document_id ??
                                        null),
                                  },
                                ]
                              : []),
                          ],
                        }
                      : {}),
                    details:
                      step < 3
                        ? { occupation: value.occupation }
                        : {
                            occupation: value.occupation,
                            residence_condition:
                              details?.residence_condition ??
                              (uppercase(value.birthStateName) === 'DURANGO'
                                ? 'state_native'
                                : 'non_native'),
                            address_street: value.addressStreet,
                            address_exterior_number:
                              value.addressExteriorNumber,
                            address_interior_number:
                              value.addressInteriorNumber || null,
                            address_neighborhood: value.addressNeighborhood,
                            address_postal_code:
                              details?.address_postal_code ?? null,
                            address_municipality_id: value.addressMunicipalityId
                              ? Number(value.addressMunicipalityId)
                              : null,
                            address_municipality_name:
                              value.addressMunicipalityName,
                            address_state_name: value.addressStateName,
                            address_country_code: 'MX',
                            residence_started_on: normalizeDateOnly(
                              value.residenceStartedOn,
                            ),
                            ballot_nickname:
                              member.role === 'primary'
                                ? value.ballotNickname || null
                                : null,
                          },
                  },
                ],
              },
            ],
          },
        })

        setLockVersion(updatedDraft.lock_version)
        savedValues.current = mergeSavedValues(
          savedValues.current,
          value,
          step,
          canUpdateIdentity,
        )

        if (step < formSteps.length - 1) {
          toast.success('Avance guardado.')
          setStep((current) => Math.min(current + 1, formSteps.length - 1))
        } else {
          toast.success('Información de la candidatura guardada.')
          onSaved()
        }
      } catch (error) {
        const fieldErrors = serverFieldErrors(error, value, ownActionIndex)
        setRequestError(requestErrorMessage(error))
        setServerErrors(fieldErrors)
        setStep((current) => firstErrorStep(fieldErrors) ?? current)
        setFocusRequest((current) => current + 1)
      }
    },
  })

  const savedValues = useRef(form.state.values)
  const hasChanges = useCallback(
    () => hasUnsavedChanges(savedValues.current, form.state.values),
    [form],
  )

  useEffect(() => {
    unsavedCheckRef.current = hasChanges
    return () => {
      unsavedCheckRef.current = null
    }
  }, [hasChanges, unsavedCheckRef])

  useEffect(() => {
    if (focusRequest) focusFirstError(formRef.current)
  }, [focusRequest])

  useEffect(() => {
    const controller = new AbortController()
    setIdentityLoading(true)
    setIdentityLoaded(false)
    void getEditingIdentity(
      application.id,
      registration.id,
      member.id,
      controller.signal,
    )
      .then((values) => {
        if (controller.signal.aborted) return
        for (const name of Object.keys(values) as Array<keyof typeof values>) {
          if (!form.getFieldMeta(name)?.isDirty)
            form.setFieldValue(name, values[name])
        }
        savedValues.current = { ...savedValues.current, ...values }
        setIdentityLoaded(true)
        setRequestError(null)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setRequestError(error)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIdentityLoading(false)
      })
    return () => controller.abort()
  }, [application.id, registration.id, member.id, identityLoadAttempt, form])

  useEffect(() => {
    setLockVersion(application.lock_version)
  }, [application.lock_version])

  useEffect(() => {
    if (form.getFieldValue('birthCountryId')) return
    const mexico = countriesQuery.data?.find(
      (country) => country.alpha3 === 'MEX',
    )
    if (mexico) {
      form.setFieldValue('birthCountryId', String(mexico.id))
      savedValues.current = {
        ...savedValues.current,
        birthCountryId: String(mexico.id),
      }
    }
  }, [countriesQuery.data, form])

  useEffect(() => {
    if (form.getFieldValue('addressMunicipalityName')) return
    const legacyId = form.getFieldValue('addressMunicipalityId')
    const municipality = municipalitiesQuery.data?.find(
      (item) => String(item.id) === legacyId,
    )
    if (municipality) {
      const name = uppercase(municipality.name)
      form.setFieldValue('addressMunicipalityName', name)
      savedValues.current = {
        ...savedValues.current,
        addressMunicipalityName: name,
      }
    }
  }, [form, municipalitiesQuery.data])

  const measureItems = useMemo(
    () => [
      { label: 'NINGUNA', value: 'none' },
      ...(schemaQuery.data?.affirmative_action_categories ?? []).map(
        (category) => ({
          label: uppercase(category.name),
          value: String(category.id),
        }),
      ),
    ],
    [schemaQuery.data],
  )
  const genderItems = useMemo(
    () =>
      (schemaQuery.data?.genders ?? []).map((gender) => ({
        label: uppercase(gender.name),
        value: String(gender.id),
      })),
    [schemaQuery.data],
  )
  const isPending = identityMutation.isPending || draftMutation.isPending
  const electionDate = parseISO(process.election_date)
  const today = startOfToday()
  const latestResidenceDate =
    isValid(electionDate) && isBefore(electionDate, today)
      ? electionDate
      : today
  const earliestResidenceDate = subYears(latestResidenceDate, 150)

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
    | 'addressStateName'
    | 'addressStreet'
    | 'addressNeighborhood'
    | 'addressExteriorNumber'
    | 'addressInteriorNumber'
    | 'ballotNickname'
    | 'previousElectionPeriod'

  const errorOf = (field: Parameters<typeof fieldErrorMessage>[0]) =>
    fieldErrorMessage(field, serverErrors)
  const ariaOf = (
    field: Parameters<typeof fieldErrorMessage>[0],
    hasDescription = false,
  ) => fieldAria(field.name, errorOf(field), hasDescription)

  function renderTextField({
    name,
    ...props
  }: { name: TextName } & Omit<
    React.ComponentProps<typeof CaptureTextField>,
    'name' | 'value' | 'error' | 'onValueChange' | 'onBlur' | 'children'
  >) {
    const { required } = props
    return (
      <form.Field
        name={name}
        validators={{
          onSubmit: ({ value }) => {
            if (captureFieldSteps[name] !== step) return undefined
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
            if (
              name === 'previousElectionPeriod' &&
              form.getFieldValue('seeksConsecutiveElection') &&
              !/^[0-9]{4}-[0-9]{4}$/.test(value)
            ) {
              return 'El periodo debe tener el formato AAAA-AAAA, por ejemplo, 2023-2024.'
            }
            return undefined
          },
        }}
      >
        {(field) => (
          <CaptureTextField
            {...props}
            name={field.name}
            value={field.state.value}
            error={errorOf(field)}
            onBlur={field.handleBlur}
            onValueChange={field.handleChange}
          />
        )}
      </form.Field>
    )
  }

  return (
    <div className="min-h-0 overflow-y-auto border-t bg-muted/20 px-5 py-5">
      <UnsavedNavigationGuard hasChanges={hasChanges} />
      <form
        ref={formRef}
        noValidate
        className="mx-auto flex max-w-6xl flex-col gap-7"
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          void form.handleSubmit()
        }}
      >
        <ApiErrorAlert error={requestError ?? countriesQuery.error} />
        {identityLoading ? (
          <p role="status" className="text-sm text-muted-foreground">
            Cargando datos guardados…
          </p>
        ) : !identityLoaded ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => setIdentityLoadAttempt((attempt) => attempt + 1)}
          >
            Reintentar
          </Button>
        ) : null}

        <FormStepIndicator steps={formSteps} currentStep={step} />

        {step === 0 ? (
          <FieldSet>
            <FieldLegend>Información general</FieldLegend>
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {renderTextField({
                  name: 'paternalSurname',
                  label: 'Primer apellido',
                  required: true,
                })}
                {renderTextField({
                  name: 'maternalSurname',
                  label: 'Segundo apellido',
                })}
                {renderTextField({
                  name: 'givenNames',
                  label: 'Nombre(s)',
                  required: true,
                })}
                {renderTextField({
                  name: 'occupation',
                  label: 'Ocupación',
                  required: true,
                })}
                {renderTextField({
                  name: 'curp',
                  label: 'CURP',
                  minLength: 18,
                  maxLength: 18,
                  description: 'El campo vacío conserva la CURP registrada.',
                })}
                <form.Field
                  name="sex"
                  validators={{
                    onSubmit: ({ value }) =>
                      value ? undefined : 'Falta el sexo.',
                  }}
                >
                  {(field) => (
                    <Field data-invalid={Boolean(errorOf(field))}>
                      <FieldLabel htmlFor={field.name}>Sexo</FieldLabel>
                      <Select
                        items={sexItems}
                        value={field.state.value}
                        onValueChange={(value) =>
                          field.handleChange(value ?? '')
                        }
                      >
                        <SelectTrigger
                          id={field.name}
                          className="w-full"
                          {...ariaOf(field)}
                        >
                          <SelectValue />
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
                      <FieldError id={fieldErrorId(field.name)}>
                        {errorOf(field)}
                      </FieldError>
                    </Field>
                  )}
                </form.Field>
              </div>
            </FieldGroup>
          </FieldSet>
        ) : null}

        {step === 2 ? (
          <FieldSet>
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
                    <Field data-invalid={Boolean(errorOf(field))}>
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
                        invalid={Boolean(errorOf(field))}
                        describedBy={ariaOf(field)['aria-describedby']}
                        loading={countriesQuery.isPending}
                      />
                      <FieldError id={fieldErrorId(field.name)}>
                        {errorOf(field)}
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
                              stateError={errorOf(stateField)}
                              municipalityError={errorOf(municipalityField)}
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
                    onSubmit: ({ value }) => {
                      if (!value) {
                        return 'Falta la fecha de nacimiento.'
                      }
                      if (!isIsoCalendarDate(value)) {
                        return 'La fecha de nacimiento no es válida.'
                      }
                      return isBefore(parseISO(value), today)
                        ? undefined
                        : 'La fecha de nacimiento debe ser anterior a hoy.'
                    },
                  }}
                >
                  {(field) => (
                    <Field data-invalid={Boolean(errorOf(field))}>
                      <FieldLabel htmlFor={field.name}>
                        Fecha de nacimiento
                      </FieldLabel>
                      <Input
                        id={field.name}
                        type="date"
                        max={format(today, 'yyyy-MM-dd')}
                        {...ariaOf(field)}
                        onBlur={field.handleBlur}
                        value={field.state.value}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                      />
                      <FieldError id={fieldErrorId(field.name)}>
                        {errorOf(field)}
                      </FieldError>
                    </Field>
                  )}
                </form.Field>
              </div>
            </FieldGroup>
          </FieldSet>
        ) : null}

        {step === 1 ? (
          <FieldSet>
            <FieldLegend>Credencial para votar</FieldLegend>
            <FieldDescription>
              Los datos de la credencial se mantienen ocultos. Un dato nuevo
              reemplaza el que ya está registrado.
            </FieldDescription>
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {renderTextField({
                  name: 'electorKey',
                  label: 'Clave de elector',
                  minLength: 18,
                  maxLength: 18,
                })}
                {renderTextField({
                  name: 'voterCic',
                  label: 'CIC',
                  digitsOnly: true,
                  maxLength: 9,
                })}
                {renderTextField({
                  name: 'voterOcr',
                  label: 'OCR',
                  digitsOnly: true,
                  maxLength: 13,
                })}
                {renderTextField({
                  name: 'voterSection',
                  label: 'Sección',
                  digitsOnly: true,
                  maxLength: 4,
                })}
                {renderTextField({
                  name: 'voterIssueYear',
                  label: 'Año de emisión',
                  digitsOnly: true,
                  maxLength: 4,
                })}
              </div>
            </FieldGroup>
          </FieldSet>
        ) : null}

        {step === 3 ? (
          <FieldSet>
            <FieldLegend>Residencia</FieldLegend>
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <form.Field
                  name="addressStateName"
                  validators={{
                    onSubmit: ({ value }) =>
                      value.trim()
                        ? undefined
                        : 'Falta el estado de residencia.',
                  }}
                >
                  {(stateField) => (
                    <form.Field
                      name="addressMunicipalityName"
                      validators={{
                        onSubmit: ({ value }) =>
                          value.trim()
                            ? undefined
                            : 'Falta el municipio de residencia.',
                      }}
                    >
                      {(municipalityField) => (
                        <CivilPlaceFields
                          stateField={stateField}
                          municipalityField={municipalityField}
                          stateError={errorOf(stateField)}
                          municipalityError={errorOf(municipalityField)}
                          residence
                          onStateChange={() =>
                            form.setFieldValue('addressMunicipalityId', '')
                          }
                        />
                      )}
                    </form.Field>
                  )}
                </form.Field>
                {renderTextField({
                  name: 'addressStreet',
                  label: 'Calle',
                  required: true,
                })}
                {renderTextField({
                  name: 'addressNeighborhood',
                  label: 'Colonia o localidad',
                  required: true,
                })}
                {renderTextField({
                  name: 'addressExteriorNumber',
                  label: 'Número exterior',
                  required: true,
                })}
                {renderTextField({
                  name: 'addressInteriorNumber',
                  label: 'Número interior',
                })}
                <form.Field
                  name="residenceStartedOn"
                  validators={{
                    onSubmit: ({ value }) => {
                      if (!value) {
                        return 'Falta la fecha de inicio de residencia.'
                      }
                      const selectedDate = parseISO(value)
                      if (!isValid(selectedDate)) {
                        return 'La fecha de inicio de residencia no es válida.'
                      }
                      if (isBefore(latestResidenceDate, selectedDate)) {
                        return 'La residencia no puede iniciar en una fecha futura.'
                      }
                      return undefined
                    },
                  }}
                >
                  {(field) => (
                    <Field data-invalid={Boolean(errorOf(field))}>
                      <FieldLabel htmlFor={field.name}>
                        Residencia desde
                      </FieldLabel>
                      <Popover
                        open={residenceCalendarOpen}
                        onOpenChange={setResidenceCalendarOpen}
                      >
                        <PopoverTrigger
                          render={
                            <Button
                              id={field.name}
                              type="button"
                              variant="outline"
                              className="w-full justify-between"
                              {...ariaOf(field, true)}
                            />
                          }
                        >
                          {isValid(parseISO(field.state.value))
                            ? format(
                                parseISO(field.state.value),
                                'd MMMM yyyy',
                                {
                                  locale: es,
                                },
                              )
                            : 'Seleccionar fecha'}
                          <CalendarDaysIcon data-icon="inline-end" />
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-auto p-0">
                          <Calendar
                            mode="single"
                            locale={es}
                            captionLayout="dropdown"
                            startMonth={earliestResidenceDate}
                            endMonth={latestResidenceDate}
                            defaultMonth={
                              isValid(parseISO(field.state.value))
                                ? parseISO(field.state.value)
                                : latestResidenceDate
                            }
                            selected={
                              isValid(parseISO(field.state.value))
                                ? parseISO(field.state.value)
                                : undefined
                            }
                            disabled={{ after: latestResidenceDate }}
                            onSelect={(date) => {
                              field.handleChange(
                                date ? format(date, 'yyyy-MM-dd') : '',
                              )
                              setResidenceCalendarOpen(false)
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                      <FieldDescription id={fieldDescriptionId(field.name)}>
                        Admite fechas hasta el día actual, sin superar la fecha
                        de la elección.
                      </FieldDescription>
                      <FieldError id={fieldErrorId(field.name)}>
                        {errorOf(field)}
                      </FieldError>
                    </Field>
                  )}
                </form.Field>
                <form.Subscribe
                  selector={(state) => state.values.residenceStartedOn}
                >
                  {(startedOn) => (
                    <Field data-disabled>
                      <FieldLabel htmlFor={`residence-duration-${member.id}`}>
                        Tiempo de residencia
                      </FieldLabel>
                      <Input
                        id={`residence-duration-${member.id}`}
                        value={
                          residenceDuration(startedOn, process.election_date) ??
                          ''
                        }
                        placeholder="Falta la fecha de inicio de residencia"
                        disabled
                      />
                      <FieldDescription>
                        Calculado a la fecha de la elección.
                      </FieldDescription>
                    </Field>
                  )}
                </form.Subscribe>
              </div>
            </FieldGroup>
          </FieldSet>
        ) : null}

        {step === 4 ? (
          <FieldSet>
            <FieldLegend>Candidatura</FieldLegend>
            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <form.Field name="measureId">
                  {(field) => (
                    <Field>
                      <FieldLabel htmlFor={field.name}>
                        Medida compensatoria
                      </FieldLabel>
                      <Select
                        items={measureItems}
                        value={field.state.value}
                        disabled={schemaQuery.isPending || schemaQuery.isError}
                        onValueChange={(value) => {
                          field.handleChange(value ?? '')
                          form.setFieldValue('genderId', '')
                        }}
                      >
                        <SelectTrigger
                          id={field.name}
                          className="w-full"
                          {...ariaOf(field, true)}
                        >
                          <SelectValue
                            placeholder={
                              schemaQuery.isPending
                                ? 'Cargando medidas…'
                                : 'Sin selección'
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {measureItems.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <FieldDescription id={fieldDescriptionId(field.name)}>
                        {schemaQuery.isPending
                          ? 'Cargando medidas compensatorias…'
                          : schemaQuery.isError
                            ? 'No se pudieron cargar las medidas compensatorias.'
                            : schemaQuery.data.affirmative_action_categories
                                  .length === 0
                              ? 'No hay medidas compensatorias activas en este proceso.'
                              : (schemaQuery.data.affirmative_action_categories.find(
                                  (item) =>
                                    String(item.id) === field.state.value,
                                )?.description ??
                                'La medida declarada debe acreditarse en el expediente.')}
                      </FieldDescription>
                      <FieldError id={fieldErrorId(field.name)}>
                        {errorOf(field)}
                      </FieldError>
                    </Field>
                  )}
                </form.Field>

                <form.Subscribe selector={(state) => state.values.measureId}>
                  {(measureId) => {
                    const category =
                      schemaQuery.data?.affirmative_action_categories.find(
                        (item) => String(item.id) === measureId,
                      )
                    if (!category?.requires_gender_detail) return null
                    return (
                      <form.Field
                        name="genderId"
                        validators={{
                          onSubmit: ({ value }) =>
                            value ? undefined : 'Falta el género.',
                        }}
                      >
                        {(field) => (
                          <Field data-invalid={Boolean(errorOf(field))}>
                            <FieldLabel htmlFor={field.name}>Género</FieldLabel>
                            <Select
                              items={genderItems}
                              value={field.state.value}
                              onValueChange={(value) =>
                                field.handleChange(value ?? '')
                              }
                            >
                              <SelectTrigger
                                id={field.name}
                                className="w-full"
                                {...ariaOf(field)}
                              >
                                <SelectValue placeholder="Sin selección" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  {genderItems.map((item) => (
                                    <SelectItem
                                      key={item.value}
                                      value={item.value}
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                            <FieldError id={fieldErrorId(field.name)}>
                              {errorOf(field)}
                            </FieldError>
                          </Field>
                        )}
                      </form.Field>
                    )
                  }}
                </form.Subscribe>

                {member.role === 'primary'
                  ? renderTextField({
                      name: 'ballotNickname',
                      label: 'Sobrenombre',
                    })
                  : null}
              </div>

              <form.Field name="seeksConsecutiveElection">
                {(field) => (
                  <Field orientation="horizontal">
                    <Switch
                      id={field.name}
                      checked={field.state.value}
                      onCheckedChange={field.handleChange}
                    />
                    <FieldContent>
                      <FieldTitle>Elección consecutiva</FieldTitle>
                      <FieldDescription>
                        La persona se postula para un nuevo periodo en el mismo
                        cargo.
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                )}
              </form.Field>
              <form.Subscribe
                selector={(state) => state.values.seeksConsecutiveElection}
              >
                {(enabled) =>
                  enabled ? (
                    <div className="max-w-sm">
                      {renderTextField({
                        name: 'previousElectionPeriod',
                        label: 'Periodo anterior',
                        placeholder: '2023-2024',
                        maxLength: 9,
                        required: true,
                      })}
                    </div>
                  ) : null
                }
              </form.Subscribe>
            </FieldGroup>
          </FieldSet>
        ) : null}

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
          <Button type="submit" disabled={isPending || !identityLoaded}>
            {isPending ? (
              <LoaderCircleIcon
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : step === formSteps.length - 1 ? (
              <SaveIcon data-icon="inline-start" />
            ) : (
              <ChevronRightIcon data-icon="inline-end" />
            )}
            {step === formSteps.length - 1
              ? 'Guardar candidatura'
              : 'Guardar y continuar'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export function isMemberInformationComplete(member: Member): boolean {
  const details = member.details
  const requiredFields = [
    details?.occupation,
    details?.address_street,
    details?.address_exterior_number,
    details?.address_neighborhood,
    details?.address_municipality_name || details?.address_municipality_id,
    details?.address_state_name,
    details?.residence_started_on,
  ]
  return details !== null && requiredFields.every(Boolean)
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
