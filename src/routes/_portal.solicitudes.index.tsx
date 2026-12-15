import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  FilePlus2Icon,
  XIcon,
} from 'lucide-react'
import { z } from 'zod'

import { Button } from '#/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { applicationsQueryOptions } from '#/features/sirc/api/applications.api'
import { ApplicationTable } from '#/features/sirc/components/applications/application-table'
import { ApplicationTrash } from '#/features/sirc/components/applications/application-trash'
import { applicationStatusOptions } from '#/features/sirc/lib/application-status'
import type { RegistrationApplication } from '#/features/sirc/types/application.types'

const applicationSearchSchema = z.object({
  page: z.coerce.number().int().min(1).optional().catch(undefined),
  processId: z.coerce.number().int().positive().optional().catch(undefined),
  status: z
    .enum([
      'draft',
      'submitted',
      'under_review',
      'requirements_pending',
      'resolved',
      'cancelled',
    ])
    .optional()
    .catch(undefined),
})

export const Route = createFileRoute('/_portal/solicitudes/')({
  validateSearch: applicationSearchSchema,
  loaderDeps: ({ search }) => ({
    page: search.page ?? 1,
    processId: search.processId,
    status: search.status,
  }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(applicationsQueryOptions(deps)),
  head: () => ({
    meta: [{ title: 'Solicitudes · SIRC' }],
  }),
  component: ApplicationsPage,
})

function ApplicationsPage() {
  const navigate = useNavigate({ from: Route.fullPath })
  const search = Route.useSearch()
  const { user, sircContext } = Route.useRouteContext()
  const applications = useSuspenseQuery(
    applicationsQueryOptions({ ...search, page: search.page ?? 1 }),
  ).data
  const mayCreate =
    user.roles.includes('admin') ||
    user.permissions.includes('sirc-candidacy-create')
  const isAdmin = user.roles.includes('admin')
  const partyAssignments = sircContext.assignments.filter(
    (assignment) =>
      assignment.scope_type === 'political_party' &&
      assignment.responsibility_role === 'registration_responsible',
  )
  const mayUseTrash = isAdmin ||
    (user.permissions.includes('sirc-candidacy-edit') && partyAssignments.length > 0)

  function mayTrash(application: RegistrationApplication) {
    return mayUseTrash &&
      application.status === 'draft' &&
      application.channel === 'online' &&
      application.political_party_id !== null &&
      !application.alliance_id &&
      !application.independent_applicant_id &&
      (isAdmin || partyAssignments.some(
        (assignment) =>
          assignment.electoral_process_id === application.electoral_process_id &&
          assignment.political_party_id === application.political_party_id,
      ))
  }
  const hasActiveFilters = Boolean(search.processId || search.status)
  const visibleFrom =
    applications.pagination.total === 0
      ? 0
      : (applications.pagination.currentPage - 1) *
          applications.pagination.perPage +
        1
  const visibleTo = Math.min(
    applications.pagination.total,
    applications.pagination.currentPage * applications.pagination.perPage,
  )

  function updateSearch(
    updates: Partial<{
      page: number
      processId: number | undefined
      status:
        | 'draft'
        | 'submitted'
        | 'under_review'
        | 'requirements_pending'
        | 'resolved'
        | 'cancelled'
        | undefined
    }>,
  ) {
    void navigate({
      search: (current) => ({ ...current, ...updates }),
      replace: true,
    })
  }

  return (
    <div className="content-stack">
      <header className="page-heading">
        <div>
          <h1 className="display-title">Solicitudes</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {applications.pagination.total}{' '}
            {applications.pagination.total === 1 ? 'solicitud' : 'solicitudes'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {mayUseTrash ? <ApplicationTrash /> : null}
          {mayCreate ? (
            <Button
              render={<Link to="/solicitudes/nueva" preload="intent" />}
              nativeButton={false}
            >
              <FilePlus2Icon data-icon="inline-start" />
              Nueva solicitud
            </Button>
          ) : null}
        </div>
      </header>

      <Card>
        <CardHeader className="border-b py-4">
          <CardTitle className="sr-only">Filtros de solicitudes</CardTitle>
          {hasActiveFilters ? (
            <CardAction>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  updateSearch({
                    page: 1,
                    processId: undefined,
                    status: undefined,
                  })
                }
              >
                <XIcon data-icon="inline-start" />
                Limpiar filtros
              </Button>
            </CardAction>
          ) : null}
          <div
            className="filter-bar col-span-full"
            role="group"
            aria-label="Filtros de solicitudes"
          >
            <Select
              items={[
                { label: 'Todos los procesos', value: 'all' },
                ...sircContext.processes.map((process) => ({
                  label: process.name,
                  value: String(process.id),
                })),
              ]}
              value={search.processId ? String(search.processId) : 'all'}
              onValueChange={(value) =>
                updateSearch({
                  page: 1,
                  processId: value === 'all' ? undefined : Number(value),
                })
              }
            >
              <SelectTrigger className="w-full" aria-label="Proceso electoral">
                <SelectValue placeholder="Todos los procesos" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">Todos los procesos</SelectItem>
                  {sircContext.processes.map((process) => (
                    <SelectItem key={process.id} value={String(process.id)}>
                      {process.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select
              items={[
                { label: 'Todos los estados', value: 'all' },
                ...applicationStatusOptions,
              ]}
              value={search.status ?? 'all'}
              onValueChange={(value) =>
                updateSearch({
                  page: 1,
                  status:
                    value === 'all'
                      ? undefined
                      : (value as typeof search.status),
                })
              }
            >
              <SelectTrigger
                className="w-full"
                aria-label="Estado de solicitud"
              >
                <SelectValue placeholder="Todos los estados" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  {applicationStatusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="px-0">
          <ApplicationTable
            applications={applications.data}
            context={sircContext}
            hasActiveFilters={hasActiveFilters}
            mayCreate={mayCreate}
            mayTrash={mayTrash}
            onDraftMoved={() => {
              if (applications.data.length === 1 && applications.pagination.currentPage > 1) {
                updateSearch({ page: applications.pagination.currentPage - 1 })
              }
            }}
          />
        </CardContent>
        {applications.pagination.total > 0 ? (
          <CardFooter className="flex-col items-stretch gap-3 border-t sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground tabular-nums">
              Mostrando {visibleFrom}–{visibleTo} de{' '}
              {applications.pagination.total}
            </p>
            {applications.pagination.lastPage > 1 ? (
              <nav
                aria-label="Paginación de solicitudes"
                className="flex items-center justify-between gap-3 sm:justify-end"
              >
                <span className="text-sm text-muted-foreground tabular-nums">
                  Página {applications.pagination.currentPage} de{' '}
                  {applications.pagination.lastPage}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label="Página anterior"
                    disabled={applications.pagination.currentPage <= 1}
                    onClick={() =>
                      updateSearch({
                        page: applications.pagination.currentPage - 1,
                      })
                    }
                  >
                    <ChevronLeftIcon data-icon="inline-start" />
                    <span className="sr-only sm:not-sr-only">Anterior</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label="Página siguiente"
                    disabled={
                      applications.pagination.currentPage >=
                      applications.pagination.lastPage
                    }
                    onClick={() =>
                      updateSearch({
                        page: applications.pagination.currentPage + 1,
                      })
                    }
                  >
                    <span className="sr-only sm:not-sr-only">Siguiente</span>
                    <ChevronRightIcon data-icon="inline-end" />
                  </Button>
                </div>
              </nav>
            ) : null}
          </CardFooter>
        ) : null}
      </Card>
    </div>
  )
}
