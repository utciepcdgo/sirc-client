import { Link, createFileRoute } from '@tanstack/react-router'
import {
  CalendarClockIcon,
  FilePlus2Icon,
  FolderSearchIcon,
  Layers3Icon,
  MapPinnedIcon,
  UsersRoundIcon,
} from 'lucide-react'

import { Button } from '#/components/ui/button'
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

export const Route = createFileRoute('/_portal/')({
  head: () => ({
    meta: [{ title: 'Mesa de registro · SIRC' }],
  }),
  component: DashboardPage,
})

function DashboardPage() {
  const { user, sircContext } = Route.useRouteContext()
  const process = sircContext.processes.at(0)
  const grants = process?.alliance_capture_grants ?? []
  const activeAssignments = sircContext.assignments.length + grants.length
  const representedParties = new Set([
    ...(process?.political_parties ?? []).map((party) => party.id),
    ...grants.map((grant) => grant.political_party_id),
  ]).size
  const mayCreate =
    user.roles.includes('admin') ||
    user.permissions.includes('sirc-candidacy-create')

  return (
    <div className="content-stack">
      <header className="page-heading">
        <div>
          <h1 className="display-title">Mesa de registro</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            render={<Link to="/solicitudes" preload="intent" />}
            nativeButton={false}
          >
            <FolderSearchIcon data-icon="inline-start" />
            Ver solicitudes
          </Button>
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

      {process ? (
        <Card>
          <CardHeader className="border-b">
            <div>
              <CardTitle>Calendario de registro</CardTitle>
              <CardDescription>
                Jornada electoral: {formatDate(process.election_date)}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-0">
            <div className="deadline-rail">
              <Deadline
                label="Apertura del registro"
                value={process.registration_opens_at}
              />
              <Deadline
                label="Cierre del registro"
                value={process.registration_closes_at}
              />
            </div>
          </CardContent>
          <CardFooter className="grid gap-4 sm:grid-cols-4">
            <ProcessFact
              icon={Layers3Icon}
              value={String(activeAssignments)}
              label={
                activeAssignments === 1
                  ? 'asignación activa'
                  : 'asignaciones activas'
              }
            />
            <ProcessFact
              icon={UsersRoundIcon}
              value={String(representedParties)}
              label={
                representedParties === 1
                  ? 'partido político'
                  : 'partidos políticos'
              }
            />
            <ProcessFact
              icon={MapPinnedIcon}
              value={String(process.districts.length)}
              label="distritos"
            />
            <ProcessFact
              icon={CalendarClockIcon}
              value={process.timezone}
              label="zona horaria"
            />
          </CardFooter>
        </Card>
      ) : (
        <Card>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CalendarClockIcon />
              </EmptyMedia>
              <EmptyTitle>Sin procesos electorales disponibles</EmptyTitle>
              <EmptyDescription>
                La cuenta no tiene acceso a ningún proceso electoral.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </Card>
      )}
    </div>
  )
}

function Deadline({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.04em] text-muted-foreground">
        {label}
      </p>
      <time
        className="mt-1.5 block text-sm font-semibold tabular-nums"
        dateTime={value}
      >
        {formatDateTime(value)}
      </time>
    </div>
  )
}

function ProcessFact({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof UsersRoundIcon
  value: string
  label: string
}) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <Icon
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <span className="min-w-0">
        <strong className="block truncate text-lg leading-tight font-semibold tabular-nums">
          {value}
        </strong>
        <span className="mt-0.5 block text-xs text-muted-foreground">
          {label}
        </span>
      </span>
    </div>
  )
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' }).format(
    new Date(value),
  )
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}
