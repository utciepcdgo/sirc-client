import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  CalendarX2Icon,
  CheckCircle2Icon,
  CircleXIcon,
  InfoIcon,
  TriangleAlertIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '#/components/ui/button'
import { Badge } from '#/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import { ActorEmblems } from '#/features/sirc/components/shared/actor-emblems'
import { registrationActor as resolveRegistrationActor } from '#/features/sirc/lib/registration-actor'
import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { Separator } from '#/components/ui/separator'
import { Spinner } from '#/components/ui/spinner'
import {
  createApplication,
  municipalitiesQueryOptions,
} from '#/features/sirc/api/applications.api'
import { sircQueryKeys } from '#/features/sirc/api/context.api'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import { allianceCaptureAccess } from '#/features/sirc/lib/alliance-capture-access'
import type { SircContext } from '#/features/sirc/types/context.types'
import { cn } from '#/lib/utils'

type RegistrationActor = {
  value: string
  label: string
  type: 'political_party' | 'alliance' | 'independent_applicant'
  id: number
}

export function ApplicationCreateForm({ context }: { context: SircContext }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [requestError, setRequestError] = useState<unknown>(null)
  const availableProcesses = context.processes.filter((process) =>
    ['configured', 'open'].includes(process.status),
  )
  const firstProcess = availableProcesses.at(0)
  const firstActor = firstProcess
    ? registrationActors(firstProcess).at(0)
    : null
  const municipalities = useQuery(municipalitiesQueryOptions())

  const mutation = useMutation({
    mutationFn: createApplication,
    onSuccess: async (application) => {
      await queryClient.invalidateQueries({
        queryKey: sircQueryKeys.applications(),
      })
      toast.success(`Borrador n.º ${application.id} creado.`)
      await navigate({
        to: '/solicitudes/$applicationId',
        params: { applicationId: String(application.id) },
      })
    },
    onError: setRequestError,
  })

  const form = useForm({
    defaultValues: {
      processId: firstProcess ? String(firstProcess.id) : '',
      actorId: firstActor?.value ?? '',
    },
    onSubmit: async ({ value }) => {
      setRequestError(null)

      const process = availableProcesses.find(
        (item) => String(item.id) === value.processId,
      )
      const actor =
        process &&
        registrationActors(process).find((item) => item.value === value.actorId)
      if (!actor) {
        setRequestError(
          new Error('El sujeto de registro ya no está disponible.'),
        )
        return
      }
      const payload = {
        electoral_process_id: process.id,
      } as const

      await mutation.mutateAsync(
        actor.type === 'independent_applicant'
          ? { ...payload, independent_applicant_id: actor.id }
          : {
              ...payload,
              ...(actor.type === 'alliance'
                ? { alliance_id: actor.id }
                : { political_party_id: actor.id }),
            },
      )
    },
  })

  if (availableProcesses.length === 0) {
    return (
      <Card className="w-full max-w-2xl">
        <CardContent>
          <Empty className="py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CalendarX2Icon />
              </EmptyMedia>
              <EmptyTitle>No hay procesos habilitados</EmptyTitle>
              <EmptyDescription>
                Para crear una solicitud debe existir un proceso electoral
                configurado o abierto.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardContent>
        <CardFooter>
          <Button
            variant="outline"
            render={<Link to="/solicitudes" preload="intent" />}
            nativeButton={false}
          >
            Volver a solicitudes
          </Button>
        </CardFooter>
      </Card>
    )
  }

  return (
    <div className="grid w-full min-w-0 gap-6 xl:grid-cols-[minmax(19rem,24rem)_minmax(0,1fr)] xl:items-start">
      <Card className="w-full">
        <CardHeader className="border-b">
          <CardTitle className="text-base">Datos de la solicitud</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            id="application-create-form"
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void form.handleSubmit()
            }}
          >
            <FieldGroup>
              <ApiErrorAlert error={requestError} />

              <form.Field name="processId">
                {(field) => (
                  <Field data-invalid={!field.state.value}>
                    <FieldLabel htmlFor={field.name}>
                      Proceso electoral
                    </FieldLabel>
                    <Select
                      items={availableProcesses.map((process) => ({
                        label: process.name,
                        value: String(process.id),
                      }))}
                      value={field.state.value}
                      onValueChange={(value) => {
                        field.handleChange(value ?? '')
                        const process = context.processes.find(
                          (item) => String(item.id) === value,
                        )
                        form.setFieldValue(
                          'actorId',
                          process
                            ? (registrationActors(process).at(0)?.value ?? '')
                            : '',
                        )
                      }}
                    >
                      <SelectTrigger
                        id={field.name}
                        className="w-full"
                        aria-invalid={!field.state.value}
                        aria-describedby={
                          field.state.value ? undefined : `${field.name}-error`
                        }
                      >
                        <SelectValue placeholder="Sin proceso seleccionado" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {availableProcesses.map((process) => (
                            <SelectItem
                              key={process.id}
                              value={String(process.id)}
                            >
                              {process.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldError id={`${field.name}-error`}>
                      {field.state.value ? null : 'Falta el proceso electoral.'}
                    </FieldError>
                  </Field>
                )}
              </form.Field>

              <form.Subscribe selector={(state) => state.values.processId}>
                {(processId) => {
                  const process = context.processes.find(
                    (item) => String(item.id) === processId,
                  )
                  const actorItems = process ? registrationActors(process) : []

                  return (
                    <form.Field
                      name="actorId"
                      validators={{
                        onSubmit: ({ value }) =>
                          value ? undefined : 'Falta el sujeto de registro.',
                      }}
                    >
                      {(field) => (
                        <Field data-invalid={!field.state.meta.isValid}>
                          <FieldLabel htmlFor={field.name}>
                            Sujeto de registro
                          </FieldLabel>
                          <Select
                            items={actorItems}
                            value={field.state.value}
                            onValueChange={(value) =>
                              field.handleChange(value ?? '')
                            }
                          >
                            <SelectTrigger
                              id={field.name}
                              className="w-full"
                              aria-invalid={!field.state.meta.isValid}
                              aria-describedby={
                                field.state.meta.isValid
                                  ? undefined
                                  : `${field.name}-error`
                              }
                            >
                              {process &&
                              actorItems.some(
                                (actor) => actor.value === field.state.value,
                              ) ? (
                                <ActorEmblems
                                  size="sm"
                                  actor={selectionActor(
                                    field.state.value,
                                    process,
                                  )}
                                />
                              ) : null}
                              <SelectValue placeholder="Sin sujeto de registro seleccionado" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {actorItems.map((actor) => (
                                  <SelectItem
                                    key={actor.value}
                                    value={actor.value}
                                  >
                                    <span className="flex items-center gap-3">
                                      {process ? (
                                        <ActorEmblems
                                          size="sm"
                                          actor={selectionActor(
                                            actor.value,
                                            process,
                                          )}
                                        />
                                      ) : null}
                                      <span>{actor.label}</span>
                                    </span>
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                          <FieldError id={`${field.name}-error`}>
                            {field.state.meta.errors.map(String).join(', ')}
                          </FieldError>
                        </Field>
                      )}
                    </form.Field>
                  )
                }}
              </form.Subscribe>
            </FieldGroup>
          </form>
        </CardContent>

        <CardFooter className="justify-between gap-3">
          <Button
            variant="outline"
            render={<Link to="/solicitudes" preload="intent" />}
            nativeButton={false}
          >
            Cancelar
          </Button>
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting] as const}
          >
            {([canSubmit, isSubmitting]) => (
              <Button
                form="application-create-form"
                type="submit"
                aria-disabled={!canSubmit}
                disabled={
                  !canSubmit || isSubmitting || availableProcesses.length === 0
                }
              >
                {isSubmitting ? <Spinner data-icon="inline-start" /> : null}
                {isSubmitting ? 'Creando…' : 'Crear borrador'}
              </Button>
            )}
          </form.Subscribe>
        </CardFooter>
      </Card>

      <form.Subscribe
        selector={(state) =>
          [state.values.processId, state.values.actorId] as const
        }
      >
        {([processId, actorId]) => (
          <RegistrationScope
            actorId={actorId}
            context={context}
            municipalities={municipalities.data ?? []}
            processId={processId}
          />
        )}
      </form.Subscribe>
    </div>
  )
}

function selectionActor(
  value: string,
  process: SircContext['processes'][number],
) {
  const actor = parseRegistrationActor(value)
  return resolveRegistrationActor(
    {
      political_party_id: actor.type === 'political_party' ? actor.id : null,
      alliance_id: actor.type === 'alliance' ? actor.id : null,
      independent_applicant_id:
        actor.type === 'independent_applicant' ? actor.id : null,
    },
    process,
  )
}

type Process = SircContext['processes'][number]
type NominationAssignment = Process['nomination_assignments'][number]
type PartyReference = {
  id: number
  name: string
  acronym?: string | null
  logoUrl?: string | null
}
type ScopeAvailability = {
  available: boolean
  label: string
  description: string
  tone: 'information' | 'warning' | 'error' | 'success'
}
type Slot = {
  key: string
  officeLabel: string
  order: number
  showOfficeLabel: boolean
  hasSubstitute: boolean
  primary?: PartyReference
  substitute?: PartyReference
}
type Demarcation = {
  key: string
  kicker: string
  title: string
  order: number
  authorityLabel: string
  availability?: ScopeAvailability
  slots: Slot[]
}
type ScopeGroup = {
  key: string
  title: string
  description?: string
  demarcations: Demarcation[]
}

function RegistrationScope({
  actorId,
  context,
  municipalities,
  processId,
}: {
  actorId: string
  context: SircContext
  municipalities: Array<{ id: number; name: string }>
  processId: string
}) {
  const process = context.processes.find(
    (item) => String(item.id) === processId,
  )
  const actor = process
    ? registrationActors(process).find((item) => item.value === actorId)
    : undefined

  if (!process || !actor) {
    return (
      <Empty className="min-h-72 border">
        <EmptyHeader>
          <EmptyTitle>Sin sujeto de registro seleccionado</EmptyTitle>
          <EmptyDescription>
            Los espacios se muestran al seleccionar un sujeto de registro.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  if (actor.type === 'independent_applicant') {
    const applicant = process.independent_applicants.find(
      (item) => item.id === actor.id,
    )
    const district = process.districts.find(
      (item) => item.id === applicant?.electoral_district_id,
    )
    const municipality = municipalities.find(
      (item) => item.id === applicant?.municipality_id,
    )

    return (
      <section aria-labelledby="registration-scope-title" className="min-w-0">
        <ScopeHeading
          count={1}
          description="Demarcación acreditada para esta candidatura independiente."
          title="Demarcación acreditada"
        />
        <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-4">
          <Card size="sm">
            <CardHeader>
              <CardDescription>
                {district
                  ? `Distrito ${district.roman_numeral ?? district.number}`
                  : 'Municipio'}
              </CardDescription>
              <CardTitle>
                {district?.head_name ??
                  district?.name ??
                  municipality?.name ??
                  'Demarcación acreditada'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Autoridad ·{' '}
                {district
                  ? `Consejo Municipal de ${district.head_name ?? district.name}`
                  : `Consejo Municipal de ${municipality?.name ?? 'la demarcación acreditada'}`}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    )
  }

  const assignments = registrationScopeAssignments(process, actor)
  const groups = buildRegistrationScopeGroups(process, assignments, actor)
  const demarcationCount = groups.reduce(
    (total, group) => total + group.demarcations.length,
    0,
  )
  const availableCount = groups.reduce(
    (total, group) =>
      total +
      group.demarcations.filter(
        (demarcation) => demarcation.availability?.available !== false,
      ).length,
    0,
  )

  if (groups.length === 0) {
    return (
      <Empty className="min-h-72 border">
        <EmptyHeader>
          <EmptyTitle>Sin siglado aplicable</EmptyTitle>
          <EmptyDescription>
            No hay espacios siglados para este sujeto en el proceso electoral.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <section aria-labelledby="registration-scope-title" className="min-w-0">
      <ScopeHeading
        count={`${availableCount} de ${demarcationCount} disponibles`}
        description={
          actor.type === 'alliance'
            ? 'Disponibilidad conforme al siglado del partido acreditado.'
            : 'Disponibilidad directa del partido y espacios reservados por convenio.'
        }
        title={
          actor.type === 'alliance'
            ? 'Siglado aprobado'
            : 'Distritos habilitados'
        }
      />

      <Alert className="mt-4" role="status">
        <InfoIcon aria-hidden="true" />
        <AlertTitle>Se muestra la cobertura completa</AlertTitle>
        <AlertDescription>
          Incluye los distritos inhabilitados y el motivo de su
          indisponibilidad.
        </AlertDescription>
      </Alert>

      <div className="mt-6 flex flex-col gap-8">
        {groups.map((group) => (
          <section key={group.key} aria-labelledby={`scope-group-${group.key}`}>
            <div className="mb-3">
              <h3 id={`scope-group-${group.key}`} className="font-medium">
                {group.title}
              </h3>
              {group.description ? (
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {group.description}
                </p>
              ) : null}
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] items-start gap-4">
              {group.demarcations.map((demarcation) => (
                <DemarcationCard
                  key={demarcation.key}
                  demarcation={demarcation}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}

function ScopeHeading({
  count,
  description,
  title,
}: {
  count: number | string
  description: string
  title: string
}) {
  return (
    <header className="flex items-start justify-between gap-4 border-b pb-4">
      <div>
        <h2 id="registration-scope-title" className="text-lg font-semibold">
          {title}
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      <Badge variant="outline" className="tabular-nums">
        {count}
      </Badge>
    </header>
  )
}

function DemarcationCard({ demarcation }: { demarcation: Demarcation }) {
  const availability = demarcation.availability
  const AvailabilityIcon = availability
    ? {
        information: InfoIcon,
        warning: TriangleAlertIcon,
        error: CircleXIcon,
        success: CheckCircle2Icon,
      }[availability.tone]
    : null

  return (
    <Card
      size="sm"
      aria-disabled={availability?.available === false || undefined}
      className={cn(
        availability?.available === false && 'border-dashed bg-muted/20',
      )}
    >
      <CardHeader className="border-b">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <CardDescription>{demarcation.kicker}</CardDescription>
          {availability ? (
            <Badge variant={availability.tone} className="shrink-0">
              {AvailabilityIcon ? (
                <AvailabilityIcon aria-hidden="true" data-icon="inline-start" />
              ) : null}
              {availability.label}
            </Badge>
          ) : null}
        </div>
        <CardTitle>{demarcation.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {availability ? (
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            {AvailabilityIcon ? (
              <AvailabilityIcon
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0"
              />
            ) : null}
            <span>{availability.description}</span>
          </p>
        ) : null}
        {availability ? <Separator /> : null}
        {demarcation.slots.map((slot, index) => (
          <div key={slot.key} className="flex flex-col gap-3">
            {index > 0 ? <Separator /> : null}
            {demarcation.slots.length > 1 || slot.showOfficeLabel ? (
              <p className="text-sm font-medium">{slot.officeLabel}</p>
            ) : null}
            <div
              className={cn(
                'grid gap-3',
                slot.hasSubstitute ? 'grid-cols-2' : 'grid-cols-1',
              )}
            >
              <PartyRole assignment={slot.primary} role="Propietaria" />
              {slot.hasSubstitute ? (
                <PartyRole assignment={slot.substitute} role="Suplente" />
              ) : null}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

function PartyRole({
  assignment,
  role,
}: {
  assignment?: PartyReference
  role: 'Propietaria' | 'Suplente'
}) {
  const label = assignment?.acronym ?? assignment?.name ?? 'Sin asignar'

  return (
    <div className="min-w-0 text-center">
      <Avatar className="mx-auto size-12 rounded-none after:hidden">
        {assignment?.logoUrl ? (
          <AvatarImage
            src={assignment.logoUrl}
            alt=""
            className="rounded-none object-contain"
            loading="lazy"
          />
        ) : null}
        <AvatarFallback className="rounded-none bg-transparent">
          {initials(label)}
        </AvatarFallback>
      </Avatar>
      <p className="mt-2 truncate text-xs font-medium" title={label}>
        {label}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{role}</p>
    </div>
  )
}

export function registrationScopeAssignments(
  process: Process,
  actor: RegistrationActor,
): NominationAssignment[] {
  if (actor.type === 'alliance') {
    return process.nomination_assignments.filter(
      (assignment) => assignment.alliance_id === actor.id,
    )
  }

  const allianceIds = new Set(
    process.nomination_assignments
      .filter((assignment) => assignment.political_party_id === actor.id)
      .map((assignment) => assignment.alliance_id),
  )

  return process.nomination_assignments.filter((assignment) =>
    allianceIds.has(assignment.alliance_id),
  )
}

export function buildRegistrationScopeGroups(
  process: Process,
  assignments: NominationAssignment[],
  actor: RegistrationActor,
): ScopeGroup[] {
  const legislativeAssignments = assignments.filter(
    (assignment) =>
      assignment.registration_modality === 'legislative_district_formula',
  )
  const otherAssignments = assignments.filter(
    (assignment) =>
      assignment.registration_modality !== 'legislative_district_formula',
  )
  const access =
    actor.type === 'alliance'
      ? allianceCaptureAccess(process, actor.id)
      : undefined

  return [
    ...buildLegislativeScopeGroups(process, legislativeAssignments, actor),
    ...buildAssignedScopeGroups(
      process,
      access?.hasDelegation
        ? otherAssignments.filter((assignment) =>
            access.capturePartyIds.has(assignment.political_party_id),
          )
        : otherAssignments,
      actor.type,
    ),
  ]
}

function buildLegislativeScopeGroups(
  process: Process,
  assignments: NominationAssignment[],
  actor: RegistrationActor,
): ScopeGroup[] {
  const contests = new Map<number, NominationAssignment[]>()
  for (const assignment of assignments) {
    const contestAssignments = contests.get(assignment.electoral_contest_id)
    if (contestAssignments) contestAssignments.push(assignment)
    else contests.set(assignment.electoral_contest_id, [assignment])
  }

  const directParty =
    actor.type === 'political_party'
      ? process.political_parties.find((party) => party.id === actor.id)
      : undefined
  const accessiblePartyIds =
    actor.type === 'alliance'
      ? allianceCaptureAccess(process, actor.id).capturePartyIds
      : new Set(process.political_parties.map((party) => party.id))

  return [...contests.entries()].map(([contestId, contestAssignments]) => {
    const contest = contestAssignments[0]
    const allianceName = contest.alliance_name

    return {
      key: `legislative:${contestId}`,
      title: contest.election_name,
      demarcations: [...process.districts]
        .sort((left, right) => left.number - right.number)
        .map((district) => {
          const districtAssignments = contestAssignments.filter(
            (assignment) => assignment.electoral_district_id === district.id,
          )
          const coveredByAlliance = districtAssignments.length > 0
          const accessibleAssignments = districtAssignments.filter(
            (assignment) =>
              accessiblePartyIds.has(assignment.political_party_id),
          )
          const available =
            actor.type === 'political_party'
              ? !coveredByAlliance
              : accessibleAssignments.length > 0
          const primary = districtAssignments.find(
            (assignment) => assignment.member_role === 'primary',
          )
          const substitute = districtAssignments.find(
            (assignment) => assignment.member_role === 'substitute',
          )
          const directPartyReference = directParty
            ? partyReferenceFromPoliticalParty(directParty)
            : undefined

          return {
            key: `district:${district.id}`,
            kicker: `Distrito ${district.roman_numeral ?? district.number}`,
            title: district.head_name ?? district.name,
            order: district.number,
            authorityLabel: `Consejo Municipal de ${district.head_name ?? district.name}`,
            availability: legislativeAvailability({
              actor,
              allianceName,
              available,
              coveredByAlliance,
              districtAssignments,
              accessibleAssignments,
              directPartyName: directParty?.name,
            }),
            slots: [
              {
                key: 'legislative_district_formula:local_deputy',
                officeLabel: 'Diputación local',
                order: 0,
                showOfficeLabel: false,
                hasSubstitute: true,
                primary:
                  actor.type === 'political_party' && !coveredByAlliance
                    ? directPartyReference
                    : primary
                      ? partyReferenceFromAssignment(primary)
                      : undefined,
                substitute:
                  actor.type === 'political_party' && !coveredByAlliance
                    ? directPartyReference
                    : substitute
                      ? partyReferenceFromAssignment(substitute)
                      : undefined,
              },
            ],
          }
        }),
    }
  })
}

function legislativeAvailability({
  actor,
  allianceName,
  available,
  coveredByAlliance,
  districtAssignments,
  accessibleAssignments,
  directPartyName,
}: {
  actor: RegistrationActor
  allianceName: string
  available: boolean
  coveredByAlliance: boolean
  districtAssignments: NominationAssignment[]
  accessibleAssignments: NominationAssignment[]
  directPartyName?: string
}): ScopeAvailability {
  if (actor.type === 'political_party') {
    return available
      ? {
          available: true,
          label: 'Disponible',
          description: `${directPartyName ?? 'El partido político'} puede postular la fórmula sin convenio.`,
          tone: 'success',
        }
      : {
          available: false,
          label: 'En convenio',
          description: `Este distrito solo admite postulaciones por ${allianceName}.`,
          tone: 'information',
        }
  }

  if (!coveredByAlliance) {
    return {
      available: false,
      label: 'Fuera del convenio',
      description: `El convenio de ${allianceName} no incluye este distrito.`,
      tone: 'error',
    }
  }

  if (available) {
    const accessibleNames = uniquePartyNames(accessibleAssignments)

    return {
      available: true,
      label: 'Disponible',
      description: `${accessibleNames || 'El partido acreditado'} tiene al menos un carácter siglado en esta fórmula.`,
      tone: 'success',
    }
  }

  const assignedNames = uniquePartyNames(districtAssignments)
  return {
    available: false,
    label: 'Otro partido',
    description: `El siglado de esta fórmula corresponde a ${assignedNames || 'otro partido integrante'}.`,
    tone: 'warning',
  }
}

function uniquePartyNames(assignments: NominationAssignment[]): string {
  return [
    ...new Set(
      assignments.map(
        (assignment) =>
          assignment.political_party_name || assignment.political_party_acronym,
      ),
    ),
  ]
    .filter(Boolean)
    .join(' y ')
}

function buildAssignedScopeGroups(
  process: Process,
  assignments: NominationAssignment[],
  actorType: RegistrationActor['type'],
): ScopeGroup[] {
  const groups = new Map<
    string,
    ScopeGroup & {
      demarcationMap: Map<string, Demarcation & { slotMap: Map<string, Slot> }>
    }
  >()

  for (const assignment of assignments) {
    const groupKey =
      actorType === 'alliance'
        ? String(assignment.electoral_contest_id)
        : `${assignment.alliance_id}:${assignment.electoral_contest_id}`
    let group = groups.get(groupKey)
    if (!group) {
      group = {
        key: groupKey,
        title:
          actorType === 'alliance'
            ? assignment.election_name
            : assignment.alliance_name,
        description:
          actorType === 'alliance' ? undefined : assignment.election_name,
        demarcations: [],
        demarcationMap: new Map(),
      }
      groups.set(groupKey, group)
    }

    const territory = territoryForAssignment(process, assignment)
    let demarcation = group.demarcationMap.get(territory.key)
    if (!demarcation) {
      demarcation = { ...territory, slots: [], slotMap: new Map() }
      group.demarcationMap.set(territory.key, demarcation)
      group.demarcations.push(demarcation)
    }

    const slotKey = [
      assignment.registration_modality,
      assignment.office_type,
      assignment.list_position ?? '',
    ].join(':')
    let slot = demarcation.slotMap.get(slotKey)
    if (!slot) {
      slot = {
        key: slotKey,
        officeLabel: officeLabel(assignment),
        order: officeOrder(assignment),
        showOfficeLabel: !['local_deputy', 'governor'].includes(
          assignment.office_type,
        ),
        hasSubstitute:
          assignment.registration_modality !== 'gubernatorial_candidacy',
      }
      demarcation.slotMap.set(slotKey, slot)
      demarcation.slots.push(slot)
    }

    if (assignment.member_role === 'primary') {
      slot.primary = partyReferenceFromAssignment(assignment)
    }
    if (assignment.member_role === 'substitute') {
      slot.substitute = partyReferenceFromAssignment(assignment)
    }
  }

  return [...groups.values()].map((group) => ({
    key: group.key,
    title: group.title,
    description: group.description,
    demarcations: group.demarcations
      .map((demarcation) => ({
        key: demarcation.key,
        kicker: demarcation.kicker,
        title: demarcation.title,
        order: demarcation.order,
        authorityLabel: demarcation.authorityLabel,
        slots: [...demarcation.slots].sort(
          (left, right) => left.order - right.order,
        ),
      }))
      .sort((left, right) => left.order - right.order),
  }))
}

function partyReferenceFromAssignment(
  assignment: NominationAssignment,
): PartyReference {
  return {
    id: assignment.political_party_id,
    name: assignment.political_party_name,
    acronym: assignment.political_party_acronym,
    logoUrl: assignment.political_party_logo_url,
  }
}

function partyReferenceFromPoliticalParty(
  party: Process['political_parties'][number],
): PartyReference {
  return {
    id: party.id,
    name: party.name,
    acronym: party.acronym,
    logoUrl: party.logo_url,
  }
}

function territoryForAssignment(
  process: Process,
  assignment: NominationAssignment,
): Omit<Demarcation, 'slots'> {
  if (assignment.electoral_district_id !== null) {
    const district = process.districts.find(
      (item) => item.id === assignment.electoral_district_id,
    )
    return {
      key: `district:${assignment.electoral_district_id}`,
      kicker: `Distrito ${district?.roman_numeral ?? district?.number ?? assignment.electoral_district_id}`,
      title:
        district?.head_name ??
        district?.name ??
        assignment.district_name ??
        'Sin cabecera registrada',
      order: district?.number ?? assignment.electoral_district_id,
      authorityLabel: `Consejo Municipal de ${district?.head_name ?? district?.name ?? assignment.district_name ?? 'la cabecera distrital'}`,
    }
  }

  if (assignment.municipality_id !== null) {
    return {
      key: `municipality:${assignment.municipality_id}`,
      kicker: 'Municipio',
      title:
        assignment.municipality_name ??
        `Municipio ${assignment.municipality_id}`,
      order: assignment.municipality_id,
      authorityLabel: `Consejo Municipal de ${assignment.municipality_name ?? `Municipio ${assignment.municipality_id}`}`,
    }
  }

  return {
    key: 'state',
    kicker: 'Ámbito estatal',
    title: 'Durango',
    order: 0,
    authorityLabel: 'Consejo General',
  }
}

function officeLabel(assignment: NominationAssignment): string {
  return {
    local_deputy: 'Diputación local',
    municipal_president: 'Presidencia municipal',
    municipal_syndic: 'Sindicatura',
    municipal_councilor: `Regiduría ${assignment.list_position ?? ''}`.trim(),
    governor: 'Gubernatura',
  }[assignment.office_type]
}

function officeOrder(assignment: NominationAssignment): number {
  return {
    governor: 0,
    local_deputy: 0,
    municipal_president: 0,
    municipal_syndic: 1,
    municipal_councilor: 10 + (assignment.list_position ?? 0),
  }[assignment.office_type]
}

function initials(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toLocaleUpperCase('es-MX')
}

export function registrationActors(
  process: SircContext['processes'][number],
): RegistrationActor[] {
  const alliances = new Map<number, RegistrationActor>()
  for (const assignment of process.nomination_assignments) {
    if (
      !alliances.has(assignment.alliance_id) &&
      allianceCaptureAccess(
        process,
        assignment.alliance_id,
      ).capturePartyIds.has(assignment.political_party_id)
    ) {
      alliances.set(assignment.alliance_id, {
        value: `alliance:${assignment.alliance_id}`,
        label: assignment.alliance_name,
        type: 'alliance',
        id: assignment.alliance_id,
      })
    }
  }

  return [
    ...process.political_parties.map((politicalParty) => ({
      value: `political_party:${politicalParty.id}`,
      label: `Partido político · ${politicalParty.name}`,
      type: 'political_party' as const,
      id: politicalParty.id,
    })),
    ...alliances.values(),
    ...process.independent_applicants.map((applicant) => ({
      value: `independent_applicant:${applicant.id}`,
      label: `Candidatura independiente · ${applicant.applicant_name}`,
      type: 'independent_applicant' as const,
      id: applicant.id,
    })),
  ]
}

function parseRegistrationActor(value: string): RegistrationActor {
  const [type, rawId] = value.split(':')
  const id = Number(rawId)

  if (
    (type !== 'political_party' &&
      type !== 'alliance' &&
      type !== 'independent_applicant') ||
    !Number.isInteger(id) ||
    id < 1
  ) {
    throw new Error('El sujeto de registro no es válido.')
  }

  return { value, label: '', type, id }
}
