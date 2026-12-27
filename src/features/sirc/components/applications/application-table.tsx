import {
  ChevronRightIcon,
  FileStackIcon,
  FileTextIcon,
  UsersRoundIcon,
} from 'lucide-react'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { Link, useNavigate } from '@tanstack/react-router'

import { ActorEmblems } from '#/features/sirc/components/shared/actor-emblems'
import { MoveDraftToTrashButton } from '#/features/sirc/components/applications/application-trash'
import { commonRegistrationActor, registrationActor } from '#/features/sirc/lib/registration-actor'
import type { RegistrationActor } from '#/features/sirc/lib/registration-actor'
import { Button } from '#/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table'
import { ApplicationStatusBadge } from '#/features/sirc/lib/application-status'
import { cn } from '#/lib/utils'
import type { RegistrationApplication } from '#/features/sirc/types/application.types'
import type { SircContext } from '#/features/sirc/types/context.types'

const columnHelper = createColumnHelper<RegistrationApplication>()

export function ApplicationTable({
  applications,
  context,
  hasActiveFilters,
  mayCreate,
  mayTrash,
  onDraftMoved,
}: {
  applications: RegistrationApplication[]
  context: SircContext
  hasActiveFilters: boolean
  mayCreate: boolean
  mayTrash: (application: RegistrationApplication) => boolean
  onDraftMoved: () => void
}) {
  const navigate = useNavigate()
  const commonActor = commonRegistrationActor(applications, context.processes)
  const columns = [
    columnHelper.accessor('folio', {
      header: 'Solicitud',
      cell: ({ row, getValue }) => {
        const label = getValue() ?? `Borrador n.º ${row.original.id}`

        return (
          <Link
            to="/solicitudes/$applicationId"
            params={{ applicationId: String(row.original.id) }}
            preload="intent"
            aria-label={`Abrir solicitud ${label}`}
            className="font-semibold tabular-nums underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {label}
          </Link>
        )
      },
    }),
    columnHelper.display({
      id: 'registration_actor',
      header: 'Sujeto de registro',
      cell: ({ row }) => {
        const process = context.processes.find(
          (item) => item.id === row.original.electoral_process_id,
        )
        const actor = registrationActor(row.original, process)

        return <ActorIdentity actor={actor} />
      },
    }),
    columnHelper.display({
      id: 'application_progress',
      header: 'Expediente',
      cell: ({ row }) => (
        <div className="flex items-center gap-4">
          <ApplicationMetric
            icon={FileStackIcon}
            value={row.original.registrations_count}
            singular="candidatura"
            plural="candidaturas"
          />
          <ApplicationMetric
            icon={UsersRoundIcon}
            value={row.original.members_count}
            singular="integrante"
            plural="integrantes"
          />
        </div>
      ),
    }),
    columnHelper.accessor('status', {
      header: 'Estado',
      cell: ({ getValue }) => <ApplicationStatusBadge status={getValue()} />,
    }),
    columnHelper.accessor('updated_at', {
      header: 'Actualización',
      cell: ({ getValue }) => {
        const formatted = formatDateTime(getValue())

        return (
          <time
            dateTime={getValue()}
            className="flex flex-col gap-0.5 text-muted-foreground tabular-nums"
          >
            <span>{formatted.date}</span>
            <span className="text-xs">{formatted.time}</span>
          </time>
        )
      },
    }),
    columnHelper.display({
      id: 'open',
      header: () => <span className="sr-only">Acciones</span>,
      cell: ({ row }) =>
        mayTrash(row.original) ? (
          <MoveDraftToTrashButton draftId={row.original.id} onMoved={onDraftMoved} />
        ) : (
          <ChevronRightIcon
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
        ),
    }),
  ]

  const table = useReactTable({
    data: applications,
    columns,
    getCoreRowModel: getCoreRowModel(),
    state: { columnVisibility: { registration_actor: !commonActor } },
  })

  if (applications.length === 0) {
    return (
      <Empty className="min-h-72">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileTextIcon />
          </EmptyMedia>
          <EmptyTitle>
            {hasActiveFilters ? 'Sin resultados' : 'No hay solicitudes'}
          </EmptyTitle>
          <EmptyDescription>
            {hasActiveFilters
              ? 'Ninguna solicitud coincide con los filtros.'
              : 'No hay solicitudes disponibles para esta cuenta.'}
          </EmptyDescription>
        </EmptyHeader>
        {!hasActiveFilters && mayCreate ? (
          <EmptyContent>
            <Button
              render={<Link to="/solicitudes/nueva" preload="intent" />}
              nativeButton={false}
            >
              Nueva solicitud
            </Button>
          </EmptyContent>
        ) : null}
      </Empty>
    )
  }

  return (
    <>
      {commonActor ? (
        <div className="px-4 py-3">
          <ActorIdentity actor={commonActor} />
        </div>
      ) : null}
      <Table className={commonActor ? 'min-w-[44rem]' : 'min-w-[64rem]'}>
        <TableHeader className="bg-muted/60">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className={columnClassName(header.column.id)}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow
              key={row.id}
              className="group relative cursor-pointer focus-within:bg-muted/50 focus-within:ring-2 focus-within:ring-inset focus-within:ring-ring"
              onClick={(event) => {
                if (
                  !(event.target instanceof Node) ||
                  !event.currentTarget.contains(event.target) ||
                  isInteractiveElement(event.target)
                ) return
                void navigate({
                  to: '/solicitudes/$applicationId',
                  params: { applicationId: String(row.original.id) },
                })
              }}
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className={cn('py-3', columnClassName(cell.column.id))}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  )
}

function ActorIdentity({ actor }: { actor: RegistrationActor }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ActorEmblems actor={actor} />
      <div className="min-w-0">
        <p className="truncate font-medium" title={actor.name}>
          {actor.name}
        </p>
        <p className="text-xs text-muted-foreground">{actor.type}</p>
      </div>
    </div>
  )
}

function ApplicationMetric({
  icon: Icon,
  value,
  singular,
  plural,
}: {
  icon: typeof FileStackIcon
  value: number
  singular: string
  plural: string
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <Icon aria-hidden="true" className="size-3.5" />
      <span className="font-semibold text-foreground tabular-nums">
        {value}
      </span>
      <span>{value === 1 ? singular : plural}</span>
    </span>
  )
}

function columnClassName(columnId: string): string | undefined {
  return {
    folio: 'w-44',
    registration_actor: 'w-full min-w-72 max-w-[24rem] whitespace-normal',
    application_progress: 'w-64',
    status: 'w-40',
    updated_at: 'w-44',
    open: 'w-10 pr-4',
  }[columnId]
}

function formatDateTime(value: string): { date: string; time: string } {
  const date = new Date(value)

  return {
    date: new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' }).format(
      date,
    ),
    time: new Intl.DateTimeFormat('es-MX', { timeStyle: 'short' }).format(date),
  }
}

function isInteractiveElement(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.closest('a, button, input, select, textarea, [role="menuitem"]') !==
      null
  )
}
