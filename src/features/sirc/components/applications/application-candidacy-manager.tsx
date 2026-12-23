import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlertIcon, LockKeyholeIcon, PlusIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '#/components/ui/combobox'
import {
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
import { Spinner } from '#/components/ui/spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import {
  electoralContestsQueryOptions,
  municipalitiesQueryOptions,
  updateApplicationDraft,
} from '#/features/sirc/api/applications.api'
import { sircQueryKeys } from '#/features/sirc/api/context.api'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import { allianceCaptureAccess } from '#/features/sirc/lib/alliance-capture-access'
import {
  allianceAssignmentsForParty,
  allianceAssignmentsForSlot,
  assignedCandidacySlots,
  officeLabel,
  registrationOccupiesSlot,
  roleLabel,
  slotLabel,
} from '#/features/sirc/lib/candidacy-slots'
import type { CandidacyOfficeType } from '#/features/sirc/types/application-editor.types'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'

type Props = {
  application: ApplicationDraft
  process: SircProcess
  onCancel: () => void
}

export function ApplicationCandidacyManager({
  application,
  process,
  onCancel,
}: Props) {
  const queryClient = useQueryClient()
  const [submitted, setSubmitted] = useState(false)
  const [assignedSlotKey, setAssignedSlotKey] = useState('')
  const [contestId, setContestId] = useState('')
  const [legislativePrinciple, setLegislativePrinciple] = useState<'mr' | 'rp'>(
    'mr',
  )
  const [electoralDistrictId, setElectoralDistrictId] = useState('')
  const [municipalityId, setMunicipalityId] = useState('')
  const [officeType, setOfficeType] = useState<CandidacyOfficeType>(
    'municipal_president',
  )
  const [listPosition, setListPosition] = useState('')
  const politicalPartyId = application.political_party_id
  const allianceId = application.alliance_id
  const assignedSlots = useMemo(
    () =>
      allianceId === null
        ? []
        : assignedCandidacySlots(
            process,
            [...allianceCaptureAccess(process, allianceId).capturePartyIds],
            allianceId,
          ),
    [allianceId, process],
  )
  const availableAssignedSlots = assignedSlots.filter(
    (slot) =>
      slot.registrationModality !== 'legislative_proportional_list' &&
      !application.registrations.some((registration) =>
        registrationOccupiesSlot(registration, slot),
      ),
  )
  const allianceAssignments =
    allianceId !== null
      ? process.nomination_assignments.filter(
          (assignment) => assignment.alliance_id === allianceId,
        )
      : politicalPartyId === null
        ? []
        : allianceAssignmentsForParty(process, politicalPartyId)
  const usesAssignedSlot = allianceId !== null
  const selectedAssignedSlot = availableAssignedSlots.find(
    (slot) => slot.key === assignedSlotKey,
  )
  const contests = useQuery({
    ...electoralContestsQueryOptions(process.id),
    enabled: !usesAssignedSlot,
  })
  const municipalities = useQuery({
    ...municipalitiesQueryOptions(),
    enabled: !usesAssignedSlot,
  })
  const selectedContest = contests.data?.find(
    (contest) => String(contest.id) === contestId,
  )
  const isLegislative = selectedContest?.type === 'legislative'
  const formulaCount =
    selectedContest && politicalPartyId !== null
      ? (process.proportional_lists?.find(
          (list) =>
            list.political_party_id === politicalPartyId &&
            list.electoral_contest_id === selectedContest.id,
        )?.expected_formulas ??
        process.proportional_list_default_formulas ??
        0)
      : 0
  const canChoosePrinciple = isLegislative && formulaCount > 0
  const isProportional = canChoosePrinciple && legislativePrinciple === 'rp'
  const requiresDistrict = isLegislative && !isProportional
  const proportionalPositions = Array.from(
    { length: isProportional ? formulaCount : 0 },
    (_, index) => {
      const position = index + 1
      const occupied = application.registrations.some(
        (registration) =>
          registration.electoral_contest_id === selectedContest?.id &&
          registration.registration_modality ===
            'legislative_proportional_list' &&
          registration.list_position === position,
      )
      return {
        value: String(position),
        label: occupied
          ? `Posición ${position} (agregada)`
          : `Posición ${position}`,
        occupied,
      }
    },
  )
  const selectedProportionalPosition = proportionalPositions.find(
    (position) => position.value === listPosition && !position.occupied,
  )
  const isMunicipal = selectedContest?.type === 'municipal'
  const isCouncilor = isMunicipal && officeType === 'municipal_councilor'
  const selectedSlotContext =
    selectedContest &&
    (!requiresDistrict || electoralDistrictId) &&
    (!isProportional || selectedProportionalPosition) &&
    (!isMunicipal || municipalityId) &&
    (!isCouncilor || Number(listPosition) >= 1)
      ? {
          electoral_contest_id: selectedContest.id,
          registration_modality: isProportional
            ? ('legislative_proportional_list' as const)
            : isLegislative
              ? ('legislative_district_formula' as const)
              : isMunicipal
                ? ('municipal_slate' as const)
                : ('gubernatorial_candidacy' as const),
          office_type: isLegislative
            ? ('local_deputy' as const)
            : isMunicipal
              ? officeType
              : ('governor' as const),
          electoral_district_id: requiresDistrict
            ? Number(electoralDistrictId)
            : null,
          municipality_id: isMunicipal ? Number(municipalityId) : null,
          list_position:
            isCouncilor || isProportional ? Number(listPosition) : null,
        }
      : null
  const blockingAssignments =
    selectedSlotContext && !isProportional
      ? allianceAssignmentsForSlot(allianceAssignments, selectedSlotContext)
      : []
  const selectedSlotBlocked = blockingAssignments.length > 0

  const mutation = useMutation({
    mutationFn: updateApplicationDraft,
    onSuccess: (updatedApplication) => {
      queryClient.setQueryData(
        sircQueryKeys.application(updatedApplication.id),
        updatedApplication,
      )
      toast.success('Candidatura agregada al borrador.')
      onCancel()
    },
  })

  const districtOptions = process.districts.filter((district) => {
    const applicant = process.independent_applicants.find(
      (item) => item.id === application.independent_applicant_id,
    )
    return (
      applicant?.electoral_district_id == null ||
      applicant.electoral_district_id === district.id
    )
  })
  const municipalityOptions = (municipalities.data ?? []).filter(
    (municipality) => {
      const applicant = process.independent_applicants.find(
        (item) => item.id === application.independent_applicant_id,
      )
      return (
        applicant?.municipality_id == null ||
        applicant.municipality_id === municipality.id
      )
    },
  )

  function addCandidacy() {
    setSubmitted(true)

    if (usesAssignedSlot) {
      if (!selectedAssignedSlot) return

      mutation.mutate({
        applicationId: application.id,
        payload: {
          lock_version: application.lock_version,
          registrations: [
            {
              election_id: selectedAssignedSlot.electionId,
              registration_modality: selectedAssignedSlot.registrationModality,
              office_type: selectedAssignedSlot.officeType,
              electoral_district_id: selectedAssignedSlot.electoralDistrictId,
              municipality_id: selectedAssignedSlot.municipalityId,
              sponsoring_party_id: politicalPartyId,
              list_position: selectedAssignedSlot.listPosition,
            },
          ],
        },
      })
      return
    }

    if (!selectedSlotContext || selectedSlotBlocked) return
    const { electoral_contest_id: electionId, ...slot } = selectedSlotContext

    mutation.mutate({
      applicationId: application.id,
      payload: {
        lock_version: application.lock_version,
        registrations: [
          {
            ...slot,
            election_id: electionId,
            sponsoring_party_id: politicalPartyId,
          },
        ],
      },
    })
  }

  const districtField = isLegislative ? (
    <Field data-invalid={submitted && !electoralDistrictId}>
      <FieldLabel htmlFor="electoralDistrictId">Distrito</FieldLabel>
      <SearchableOptionCombobox
        id="electoralDistrictId"
        value={electoralDistrictId}
        onValueChange={setElectoralDistrictId}
        placeholder="Buscar distrito"
        emptyLabel="Sin distritos disponibles."
        triggerLabel="Mostrar distritos"
        invalid={submitted && !electoralDistrictId}
        options={districtOptions.map((district) => {
          const assignments = allianceAssignmentsForSlot(allianceAssignments, {
            electoral_contest_id: selectedContest.id,
            registration_modality: 'legislative_district_formula',
            office_type: 'local_deputy',
            electoral_district_id: district.id,
            municipality_id: null,
            list_position: null,
          })

          return {
            value: String(district.id),
            label: district.roman_numeral
              ? `Distrito ${district.roman_numeral}: ${district.name}`
              : district.name,
            disabled: assignments.length > 0,
            note:
              assignments.length > 0
                ? `Reservado por ${assignments[0].alliance_name}`
                : undefined,
          }
        })}
      />
      <FieldError>
        {submitted && !electoralDistrictId ? 'Falta el distrito.' : null}
      </FieldError>
    </Field>
  ) : null

  return (
    <>
      <DialogHeader className="shrink-0 px-5 py-4 pr-14">
        <DialogTitle>Agregar candidatura</DialogTitle>
        <DialogDescription>
          Incorpora un cargo, un distrito o una posición de Lista A al borrador.
        </DialogDescription>
      </DialogHeader>

      <div className="min-h-0 flex-1 overflow-y-auto border-t px-5 py-5">
        <form
          id="application-candidacy-manager"
          onSubmit={(event) => {
            event.preventDefault()
            addCandidacy()
          }}
        >
          <FieldGroup>
            <ApiErrorAlert error={mutation.error} />

            {usesAssignedSlot ? (
              <AssignedSlotField
                slots={availableAssignedSlots}
                value={assignedSlotKey}
                submitted={submitted}
                onChange={setAssignedSlotKey}
              />
            ) : (
              <>
                <Field data-invalid={submitted && !selectedContest}>
                  <FieldLabel htmlFor="contestId">Elección</FieldLabel>
                  <Select
                    items={(contests.data ?? []).map((contest) => ({
                      label: contest.name,
                      value: String(contest.id),
                    }))}
                    value={contestId}
                    onValueChange={(value) => {
                      setContestId(value ?? '')
                      setSubmitted(false)
                      setLegislativePrinciple('mr')
                      setElectoralDistrictId('')
                      setMunicipalityId('')
                      setOfficeType('municipal_president')
                      setListPosition('')
                    }}
                    disabled={contests.isPending}
                  >
                    <SelectTrigger
                      id="contestId"
                      className="w-full"
                      aria-invalid={submitted && !selectedContest}
                    >
                      <SelectValue
                        placeholder={
                          contests.isPending
                            ? 'Cargando elecciones…'
                            : 'Sin elección seleccionada'
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {(contests.data ?? []).map((contest) => (
                          <SelectItem
                            key={contest.id}
                            value={String(contest.id)}
                          >
                            {contest.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldError>
                    {submitted && !selectedContest
                      ? 'Falta la elección.'
                      : null}
                  </FieldError>
                </Field>

                {canChoosePrinciple ? (
                  <Tabs
                    value={isProportional ? 'rp' : 'mr'}
                    onValueChange={(value) => {
                      if (value !== 'mr' && value !== 'rp') return
                      setLegislativePrinciple(value)
                      setSubmitted(false)
                    }}
                    className="gap-4"
                  >
                    <TabsList
                      aria-label="Principio de postulación"
                      className="h-auto w-full"
                    >
                      <TabsTrigger
                        value="mr"
                        className="min-h-9 whitespace-normal"
                      >
                        Mayoría relativa
                      </TabsTrigger>
                      <TabsTrigger
                        value="rp"
                        className="min-h-9 whitespace-normal"
                      >
                        Representación proporcional
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="mr">{districtField}</TabsContent>
                    <TabsContent value="rp">
                      <Field
                        data-invalid={
                          submitted && !selectedProportionalPosition
                        }
                      >
                        <FieldLabel htmlFor="proportionalPosition">
                          Posición en la Lista A
                        </FieldLabel>
                        <Select
                          items={proportionalPositions}
                          value={listPosition}
                          onValueChange={(value) =>
                            setListPosition(value ?? '')
                          }
                        >
                          <SelectTrigger
                            id="proportionalPosition"
                            className="w-full"
                            aria-invalid={
                              submitted && !selectedProportionalPosition
                            }
                            aria-describedby="proportional-formula-description"
                          >
                            <SelectValue placeholder="Seleccionar posición" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {proportionalPositions.map((position) => (
                                <SelectItem
                                  key={position.value}
                                  value={position.value}
                                  disabled={position.occupied}
                                >
                                  {position.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <FieldDescription id="proportional-formula-description">
                          Cada posición incluye una candidatura propietaria y
                          una suplencia.
                        </FieldDescription>
                        <FieldError>
                          {submitted && !selectedProportionalPosition
                            ? 'Falta una posición disponible.'
                            : null}
                        </FieldError>
                      </Field>
                    </TabsContent>
                  </Tabs>
                ) : (
                  districtField
                )}

                {isMunicipal ? (
                  <FieldGroup>
                    <Field data-invalid={submitted && !municipalityId}>
                      <FieldLabel htmlFor="municipalityId">
                        Municipio
                      </FieldLabel>
                      <SearchableOptionCombobox
                        id="municipalityId"
                        value={municipalityId}
                        onValueChange={setMunicipalityId}
                        placeholder="Buscar municipio"
                        emptyLabel="Sin municipios disponibles."
                        triggerLabel="Mostrar municipios"
                        invalid={submitted && !municipalityId}
                        options={municipalityOptions.map((municipality) => ({
                          value: String(municipality.id),
                          label: municipality.name,
                        }))}
                      />
                      <FieldError>
                        {submitted && !municipalityId
                          ? 'Falta el municipio.'
                          : null}
                      </FieldError>
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="officeType">Cargo</FieldLabel>
                      <Select
                        items={[
                          {
                            label: officeLabel('municipal_president'),
                            value: 'municipal_president',
                          },
                          {
                            label: officeLabel('municipal_syndic'),
                            value: 'municipal_syndic',
                          },
                          {
                            label: officeLabel('municipal_councilor'),
                            value: 'municipal_councilor',
                          },
                        ]}
                        value={officeType}
                        onValueChange={(value) => {
                          setOfficeType(value as CandidacyOfficeType)
                          setListPosition('')
                        }}
                      >
                        <SelectTrigger id="officeType" className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {[
                              'municipal_president',
                              'municipal_syndic',
                              'municipal_councilor',
                            ].map((office) => {
                              const assignments = municipalityId
                                ? allianceAssignmentsForSlot(
                                    allianceAssignments,
                                    {
                                      electoral_contest_id: selectedContest.id,
                                      registration_modality: 'municipal_slate',
                                      office_type:
                                        office as CandidacyOfficeType,
                                      electoral_district_id: null,
                                      municipality_id: Number(municipalityId),
                                      list_position:
                                        office === 'municipal_councilor' &&
                                        Number(listPosition) >= 1
                                          ? Number(listPosition)
                                          : null,
                                    },
                                  )
                                : []

                              return (
                                <SelectItem
                                  key={office}
                                  value={office}
                                  disabled={assignments.length > 0}
                                >
                                  {officeLabel(office)}
                                  {assignments.length > 0
                                    ? ` · reservado por ${assignments[0].alliance_name}`
                                    : ''}
                                </SelectItem>
                              )
                            })}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>

                    {isCouncilor ? (
                      <Field
                        data-invalid={submitted && Number(listPosition) < 1}
                      >
                        <FieldLabel htmlFor="listPosition">Posición</FieldLabel>
                        <Input
                          id="listPosition"
                          type="number"
                          min={1}
                          max={255}
                          value={listPosition}
                          onChange={(event) =>
                            setListPosition(event.target.value)
                          }
                          aria-invalid={submitted && Number(listPosition) < 1}
                        />
                        <FieldError>
                          {submitted && Number(listPosition) < 1
                            ? 'Falta la posición de la regiduría.'
                            : null}
                        </FieldError>
                      </Field>
                    ) : null}
                  </FieldGroup>
                ) : null}

                {selectedSlotBlocked ? (
                  <BlockedSlotAlert assignments={blockingAssignments} />
                ) : null}
              </>
            )}
          </FieldGroup>
        </form>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 border-t px-5 py-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          type="submit"
          form="application-candidacy-manager"
          disabled={
            mutation.isPending ||
            selectedSlotBlocked ||
            (usesAssignedSlot && availableAssignedSlots.length === 0)
          }
        >
          {mutation.isPending ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <PlusIcon data-icon="inline-start" />
          )}
          {mutation.isPending ? 'Agregando…' : 'Agregar candidatura'}
        </Button>
      </div>
    </>
  )
}

function AssignedSlotField({
  slots,
  value,
  submitted,
  onChange,
}: {
  slots: ReturnType<typeof assignedCandidacySlots>
  value: string
  submitted: boolean
  onChange: (value: string) => void
}) {
  const selected = slots.find((slot) => slot.key === value)

  return (
    <>
      {slots.length === 0 ? (
        <Alert>
          <CircleAlertIcon aria-hidden="true" />
          <AlertTitle>Sin espacios pendientes</AlertTitle>
          <AlertDescription>
            Todos los cargos asignados al partido ya están incluidos en esta
            solicitud.
          </AlertDescription>
        </Alert>
      ) : (
        <Field data-invalid={submitted && !selected}>
          <FieldLabel htmlFor="assignedSlotKey">Espacio de captura</FieldLabel>
          <SearchableOptionCombobox
            id="assignedSlotKey"
            value={value}
            onValueChange={onChange}
            placeholder="Buscar cargo o demarcación"
            emptyLabel="Sin espacios disponibles."
            triggerLabel="Mostrar espacios de captura"
            invalid={submitted && !selected}
            options={slots.map((slot) => ({
              value: slot.key,
              label: slotLabel(slot),
            }))}
          />
          {selected ? (
            <FieldDescription>
              {selected.allianceName} · captura asignada:{' '}
              {selected.roles.map(roleLabel).join(' y ')}
            </FieldDescription>
          ) : null}
          <FieldError>
            {submitted && !selected ? 'Falta el espacio de captura.' : null}
          </FieldError>
        </Field>
      )}
    </>
  )
}

type SearchableOption = {
  value: string
  label: string
  disabled?: boolean
  note?: string
}

function SearchableOptionCombobox({
  emptyLabel,
  id,
  invalid,
  onValueChange,
  options,
  placeholder,
  triggerLabel,
  value,
}: {
  emptyLabel: string
  id: string
  invalid: boolean
  onValueChange: (value: string) => void
  options: SearchableOption[]
  placeholder: string
  triggerLabel: string
  value: string
}) {
  const selected = options.find((option) => option.value === value) ?? null

  return (
    <Combobox
      items={options}
      value={selected}
      onValueChange={(option) => onValueChange(option?.value ?? '')}
      itemToStringLabel={(option) => option.label}
      itemToStringValue={(option) => option.value}
      isItemEqualToValue={(option, current) => option.value === current.value}
      autoHighlight
    >
      <ComboboxInput
        id={id}
        className="w-full"
        placeholder={placeholder}
        triggerLabel={triggerLabel}
        aria-invalid={invalid}
      />
      <ComboboxContent>
        <ComboboxEmpty>{emptyLabel}</ComboboxEmpty>
        <ComboboxList>
          {(option: SearchableOption) => (
            <ComboboxItem
              key={option.value}
              value={option}
              disabled={option.disabled}
            >
              <span className="min-w-0 flex-1 truncate">{option.label}</span>
              {option.note ? (
                <span className="text-xs text-muted-foreground">
                  {option.note}
                </span>
              ) : null}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

function BlockedSlotAlert({
  assignments,
}: {
  assignments: ReturnType<typeof allianceAssignmentsForSlot>
}) {
  const allianceName = assignments[0]?.alliance_name
  const siglado = assignments
    .map(
      (assignment) =>
        `${roleLabel(assignment.member_role)}: ${assignment.political_party_name}`,
    )
    .join(' · ')

  return (
    <Alert>
      <LockKeyholeIcon aria-hidden="true" />
      <AlertTitle>Espacio reservado por el convenio</AlertTitle>
      <AlertDescription>
        Este cargo pertenece a {allianceName}. La captura corresponde a la
        solicitud compartida del convenio.
        {siglado ? ` Siglado: ${siglado}.` : ''}
      </AlertDescription>
    </Alert>
  )
}
