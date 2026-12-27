import type { ReactNode } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { CalendarClockIcon, FilePlus2Icon } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { Card } from '#/components/ui/card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import { PendingApplications } from '#/features/sirc/components/home/pending-applications'
import { formatRegistrationDeadline } from '#/features/sirc/lib/registration-countdown'

export const Route = createFileRoute('/_portal/')({
  head: () => ({
    meta: [{ title: 'Mesa de registro · SIRC' }],
  }),
  component: DashboardPage,
})

function DashboardPage() {
  const { user, sircContext } = Route.useRouteContext()
  const process = sircContext.processes.at(0)
  const mayCreate =
    user.roles.includes('admin') ||
    user.permissions.includes('sirc-candidacy-create')

  return (
    <div className="flex flex-col gap-8">
      <header className="page-heading">
        <h1 className="display-title">Mesa de registro</h1>
        {process && mayCreate ? (
          <Button
            variant="outline"
            render={<Link to="/solicitudes/nueva" preload="intent" />}
            nativeButton={false}
          >
            <FilePlus2Icon data-icon="inline-start" />
            Nueva solicitud
          </Button>
        ) : null}
      </header>

      {process ? (
        <>
          <PendingApplications context={sircContext} user={user} />
          <section
            aria-labelledby="home-calendar"
            className="flex flex-col gap-3"
          >
            <h2 id="home-calendar" className="text-base font-semibold">
              Calendario
            </h2>
            <dl className="grid gap-4 sm:grid-cols-3">
              <CalendarDate
                label="Apertura del registro"
                dateTime={process.registration_opens_at}
              >
                {formatDateTime(
                  process.registration_opens_at,
                  process.timezone,
                )}
              </CalendarDate>
              <CalendarDate
                label="Cierre del registro"
                dateTime={process.registration_closes_at}
              >
                {formatDateTime(
                  process.registration_closes_at,
                  process.timezone,
                )}
              </CalendarDate>
              <CalendarDate
                label="Jornada electoral"
                dateTime={process.election_date}
              >
                {formatDate(process.election_date)}
              </CalendarDate>
            </dl>
          </section>
        </>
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

function CalendarDate({
  label,
  dateTime,
  children,
}: {
  label: string
  dateTime: string
  children: ReactNode
}) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-semibold tabular-nums">
        <time dateTime={dateTime}>{children}</time>
      </dd>
    </div>
  )
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' }).format(
    new Date(value),
  )
}

/** Same zone and format as the countdown in the sidebar. */
function formatDateTime(value: string, timeZone: string): string {
  return formatRegistrationDeadline(Date.parse(value), timeZone) ?? value
}
