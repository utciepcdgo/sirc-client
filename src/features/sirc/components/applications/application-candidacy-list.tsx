import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { FolderOpenIcon, PlusIcon, SearchXIcon, XIcon } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import { Field, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { municipalitiesQueryOptions } from '#/features/sirc/api/applications.api'
import { ApplicationMemberEditor } from '#/features/sirc/components/applications/application-member-editor'
import {
  captureStateLabels,
  lowestCaptureState,
  registrationCapture,
} from '#/features/sirc/lib/candidacy-capture'
import type { CaptureState } from '#/features/sirc/lib/candidacy-capture'
import { candidacyMatcher } from '#/features/sirc/lib/candidacy-search'
import {
  officeLabel,
  registrationRoleAccess,
} from '#/features/sirc/lib/candidacy-slots'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'

type Registration = ApplicationDraft['registrations'][number]
type StateFilter = CaptureState | 'all'

/** Below this size the whole list fits on one screen. */
const FILTER_THRESHOLD = 6

const stateFilters: Array<{ value: StateFilter; label: string }> = [
  { value: 'all', label: 'Todas' },
  { value: 'missing', label: 'Falta capturar' },
  { value: 'incomplete', label: captureStateLabels.incomplete },
  { value: 'complete', label: captureStateLabels.complete },
]

const OFFICE_ORDER = [
  'governor',
  'local_deputy',
  'municipal_president',
  'municipal_syndic',
  'municipal_councilor',
]

function officeOrderIndex(officeType: string): number {
  const index = OFFICE_ORDER.indexOf(officeType)
  return index === -1 ? OFFICE_ORDER.length : index
}

/** Group registrations by office/election type so the type is named once per
 * group instead of repeated on every row. */
function groupRegistrationsByOffice(
  registrations: Registration[],
): Array<{ officeType: string; items: Registration[] }> {
  const groups = new Map<string, Registration[]>()
  for (const registration of registrations) {
    const items = groups.get(registration.office_type) ?? []
    items.push(registration)
    groups.set(registration.office_type, items)
  }
  return [...groups.entries()]
    .map(([officeType, items]) => ({ officeType, items }))
    .sort(
      (left, right) =>
        officeOrderIndex(left.officeType) - officeOrderIndex(right.officeType),
    )
}

export function ApplicationCandidacyList({
  application,
  process,
  registrations,
  canEdit,
  canAdd,
  canAccessSharedDocuments,
  canViewDossier,
  canRemoveRegistration,
  onAdd,
}: {
  application: ApplicationDraft
  process: SircProcess | undefined
  registrations: Registration[]
  canEdit: boolean
  canAdd: boolean
  canAccessSharedDocuments: boolean
  canViewDossier: boolean
  canRemoveRegistration: boolean
  onAdd: () => void
}) {
  const [query, setQuery] = useState('')
  const [stateFilter, setStateFilter] = useState<StateFilter>('all')
  // Una fila abierta sigue visible aunque su estado cambie al guardar: si se
  // desmontara, se cerraría la captura en curso y se perdería el foco.
  const [openedIds, setOpenedIds] = useState<ReadonlySet<number>>(new Set())
  const { data: municipalities } = useQuery({
    ...municipalitiesQueryOptions(),
    enabled: registrations.some((item) => item.municipality_id !== null),
  })

  const matches = process
    ? candidacyMatcher(query, process, municipalities)
    : () => true
  const found = registrations
    .map((registration) => ({
      registration,
      state: process
        ? lowestCaptureState(
            registrationCapture(application, registration, process),
          )
        : null,
    }))
    .filter(
      ({ registration }) =>
        openedIds.has(registration.id) ||
        matches(
          registration,
          process
            ? visibleNames(application, registration, process, canViewDossier)
            : [],
        ),
    )
  const visible = found
    .filter(
      ({ registration, state }) =>
        stateFilter === 'all' ||
        state === stateFilter ||
        openedIds.has(registration.id),
    )
    .map(({ registration }) => registration)
  const groups = groupRegistrationsByOffice(visible)
  const hasSeveralOffices =
    new Set(registrations.map((item) => item.office_type)).size > 1
  const showFilters = registrations.length >= FILTER_THRESHOLD

  function changeFilters(next: { query?: string; state?: StateFilter }) {
    if (next.query !== undefined) setQuery(next.query)
    if (next.state !== undefined) setStateFilter(next.state)
    setOpenedIds(new Set())
  }

  return (
    <Card>
      <CardHeader className="gap-3 border-b">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base">
            <h2>Candidaturas</h2>
          </CardTitle>
          {canAdd && registrations.length > 0 ? (
            <Button variant="outline" onClick={onAdd}>
              <PlusIcon data-icon="inline-start" />
              Agregar
            </Button>
          ) : null}
        </div>
        {showFilters ? (
          <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
            <Field className="max-w-md min-w-0 flex-1 basis-64">
              <FieldLabel htmlFor="candidacy-search">
                Buscar por demarcación o persona
              </FieldLabel>
              <Input
                id="candidacy-search"
                type="search"
                autoComplete="off"
                spellCheck={false}
                placeholder="Por ejemplo: IV, 4 o Ruiz"
                value={query}
                onChange={(event) =>
                  changeFilters({ query: event.target.value })
                }
              />
            </Field>
            {canEdit ? (
              <div
                role="group"
                aria-label="Filtrar por estado de captura"
                className="flex flex-wrap gap-1.5"
              >
                {stateFilters.map(({ value, label }) => (
                  <Button
                    key={value}
                    size="lg"
                    variant={stateFilter === value ? 'default' : 'outline'}
                    aria-pressed={stateFilter === value}
                    onClick={() => changeFilters({ state: value })}
                  >
                    {label}
                    <span className="tabular-nums">
                      {value === 'all'
                        ? found.length
                        : found.filter(({ state }) => state === value).length}
                    </span>
                  </Button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
        <p
          role={showFilters ? 'status' : undefined}
          className="text-sm text-muted-foreground tabular-nums"
        >
          {showFilters
            ? `Se muestran ${visible.length} de ${registrations.length} candidaturas`
            : `${registrations.length} ${registrations.length === 1 ? 'candidatura' : 'candidaturas'}`}
        </p>
      </CardHeader>
      <CardContent className="px-0">
        {registrations.length === 0 ? (
          <Empty className="border-0 py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderOpenIcon />
              </EmptyMedia>
              <EmptyTitle>Sin candidaturas</EmptyTitle>
              <EmptyDescription>
                Esta solicitud todavía no contiene candidaturas.
              </EmptyDescription>
            </EmptyHeader>
            {canAdd ? (
              <EmptyContent>
                <Button onClick={onAdd}>
                  <PlusIcon data-icon="inline-start" />
                  Agregar candidatura
                </Button>
              </EmptyContent>
            ) : null}
          </Empty>
        ) : visible.length === 0 ? (
          <Empty className="border-0 py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchXIcon />
              </EmptyMedia>
              <EmptyTitle>Sin resultados</EmptyTitle>
              <EmptyDescription>
                Ninguna candidatura coincide con la búsqueda y el estado
                seleccionados.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                variant="outline"
                onClick={() => changeFilters({ query: '', state: 'all' })}
              >
                <XIcon data-icon="inline-start" />
                Quitar filtros
              </Button>
            </EmptyContent>
          </Empty>
        ) : process ? (
          groups.map((group) => (
            <section key={group.officeType}>
              {hasSeveralOffices ? (
                <h3 className="border-b bg-muted/40 px-5 py-2 text-sm font-semibold">
                  {officeLabel(group.officeType)}
                </h3>
              ) : null}
              <div className="divide-y">
                {group.items.map((registration) => (
                  <ApplicationMemberEditor
                    key={registration.id}
                    application={application}
                    registration={registration}
                    process={process}
                    canEdit={canEdit}
                    canAccessSharedDocuments={canAccessSharedDocuments}
                    canViewDossier={canViewDossier}
                    canRemoveRegistration={canRemoveRegistration}
                    onOpen={() =>
                      setOpenedIds(
                        (current) => new Set([...current, registration.id]),
                      )
                    }
                  />
                ))}
              </div>
            </section>
          ))
        ) : null}
      </CardContent>
    </Card>
  )
}

/** Names the row itself shows; the search must not reveal the others. */
function visibleNames(
  application: ApplicationDraft,
  registration: Registration,
  process: SircProcess,
  canViewDossier: boolean,
): string[] {
  const capturableRoles = new Set(
    registrationRoleAccess(application, registration, process)
      .filter((access) => access.canCapture)
      .map((access) => access.role),
  )

  return registration.members.flatMap((member) =>
    member.person && (canViewDossier || capturableRoles.has(member.role))
      ? [member.person.full_name]
      : [],
  )
}
