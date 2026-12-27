import { useQueries, useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ChevronRightIcon, CircleCheckIcon } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { Card } from '#/components/ui/card'
import { Skeleton } from '#/components/ui/skeleton'
import {
  applicationDraftQueryOptions,
  applicationsQueryOptions,
} from '#/features/sirc/api/applications.api'
import { DistrictProgress } from '#/features/sirc/components/home/district-progress'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import { ApplicationStatusBadge } from '#/features/sirc/lib/application-status'
import { draftTask } from '#/features/sirc/lib/draft-task'
import type { DraftTask } from '#/features/sirc/lib/draft-task'
import { registrationActor } from '#/features/sirc/lib/registration-actor'
import type { AuthUser } from '#/features/auth/types/auth.types'
import type {
  ApplicationDraft,
  RegistrationApplication,
} from '#/features/sirc/types/application.types'
import type {
  SircContext,
  SircProcess,
} from '#/features/sirc/types/context.types'

/** Each detailed draft costs one request; the rest are reached from the list. */
const DETAILED_DRAFTS = 3
const RECENT_APPLICATIONS = 5

export function PendingApplications({
  context,
  user,
}: {
  context: SircContext
  user: Pick<AuthUser, 'roles' | 'permissions'>
}) {
  const draftsQuery = useQuery(applicationsQueryOptions({ status: 'draft' }))
  const recentQuery = useQuery(applicationsQueryOptions())
  const drafts = draftsQuery.data?.data ?? []
  const detailQueries = useQueries({
    queries: drafts
      .slice(0, DETAILED_DRAFTS)
      .map((draft) => applicationDraftQueryOptions(draft.id)),
  })

  const error =
    draftsQuery.error ??
    recentQuery.error ??
    detailQueries.find((query) => query.error)?.error
  const isPending =
    draftsQuery.isPending ||
    recentQuery.isPending ||
    detailQueries.some((query) => query.isPending)

  if (isPending && !error) {
    return (
      <section
        aria-label="Pendientes"
        aria-busy="true"
        className="flex flex-col gap-3"
      >
        <span role="status" className="sr-only">
          Consultando solicitudes…
        </span>
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-44 w-full" />
      </section>
    )
  }

  const processOf = (application: RegistrationApplication) =>
    context.processes.find(
      (item) => item.id === application.electoral_process_id,
    )
  const tasks = detailQueries.flatMap(({ data }) => {
    const process = data && processOf(data)
    const task = data && draftTask(data, process, user)
    return data && process && task ? [{ application: data, process, task }] : []
  })
  const taskIds = new Set(tasks.map(({ application }) => application.id))
  const otherDrafts =
    (draftsQuery.data?.pagination.total ?? 0) - detailQueries.length
  const unreviewedDraftIds = new Set(
    drafts.slice(DETAILED_DRAFTS).map((draft) => draft.id),
  )
  const settled = (recentQuery.data?.data ?? [])
    .filter(({ id }) => !taskIds.has(id) && !unreviewedDraftIds.has(id))
    .slice(0, RECENT_APPLICATIONS)
  const showActor =
    new Set(
      [...tasks.map(({ application }) => application), ...settled].map(
        (application) =>
          registrationActor(application, processOf(application)).name,
      ),
    ).size > 1
  const actorName = (application: RegistrationApplication) =>
    showActor
      ? registrationActor(application, processOf(application)).name
      : undefined

  return (
    <>
      <section
        aria-labelledby="home-pending"
        className="flex min-w-0 flex-col gap-3"
      >
        <h2 id="home-pending" className="text-base font-semibold">
          Pendientes
        </h2>
        {error ? (
          <>
            <ApiErrorAlert
              title="No se pudieron consultar todas las solicitudes"
              error={error}
            />
            <Button
              variant="outline"
              className="self-start"
              onClick={() => {
                for (const query of [
                  draftsQuery,
                  recentQuery,
                  ...detailQueries,
                ]) {
                  if (query.isError) void query.refetch()
                }
              }}
            >
              Reintentar
            </Button>
          </>
        ) : null}
        {tasks.length > 0 ? (
          <Card className="gap-0 divide-y py-0">
            {tasks.map(({ application, process, task }, index) => (
              <DraftTaskRow
                key={application.id}
                application={application}
                process={process}
                task={task}
                actorName={actorName(application)}
                isFirst={index === 0}
              />
            ))}
          </Card>
        ) : !error && otherDrafts <= 0 ? (
          <Card className="gap-1 px-4">
            <p className="flex items-center gap-2 text-base font-semibold">
              <CircleCheckIcon aria-hidden="true" className="size-5" />
              Sin pendientes
            </p>
            <p className="text-muted-foreground">
              Ningún borrador requiere captura en este momento.
            </p>
          </Card>
        ) : null}
        {otherDrafts > 0 ? (
          <Link
            to="/solicitudes"
            search={{ status: 'draft' }}
            className="self-start text-sm underline underline-offset-4"
          >
            {otherDrafts === 1
              ? 'Ver 1 borrador más'
              : `Ver ${otherDrafts} borradores más`}
          </Link>
        ) : null}
      </section>

      {settled.length > 0 ? (
        <section
          aria-labelledby="home-settled"
          className="flex min-w-0 flex-col gap-3"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="home-settled" className="text-base font-semibold">
              Sin acciones por realizar
            </h2>
            <Link
              to="/solicitudes"
              preload="intent"
              className="text-sm underline underline-offset-4"
            >
              Ver todas las solicitudes
            </Link>
          </div>
          <ul className="divide-y border-y">
            {settled.map((application) => (
              <li
                key={application.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm"
              >
                <Link
                  to="/solicitudes/$applicationId"
                  params={{ applicationId: String(application.id) }}
                  preload="intent"
                  className="min-w-28 font-semibold tabular-nums underline underline-offset-4"
                >
                  {application.folio ?? `Borrador n.º ${application.id}`}
                </Link>
                <span className="min-w-36">
                  <ApplicationStatusBadge status={application.status} />
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {[
                    actorName(application),
                    candidacies(application.registrations_count),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  )
}

function DraftTaskRow({
  application,
  process,
  task,
  actorName,
  isFirst,
}: {
  application: ApplicationDraft
  process: SircProcess
  task: DraftTask
  actorName?: string
  isFirst: boolean
}) {
  return (
    <article className="flex flex-col gap-4 px-4 py-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-80">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h3 className="text-lg leading-snug font-semibold tabular-nums">
              {task.title}
            </h3>
            <ApplicationStatusBadge status={application.status} />
          </div>
          <p className="mt-1.5 text-muted-foreground tabular-nums">
            {[
              actorName,
              `Borrador n.º ${application.id}`,
              candidacies(application.registrations.length),
            ]
              .filter(Boolean)
              .join(' · ')}
            {task.detail ? `. ${task.detail}` : ''}
          </p>
        </div>
        <Button
          size="lg"
          variant={isFirst ? 'default' : 'outline'}
          nativeButton={false}
          aria-label={`${task.action}, borrador n.º ${application.id}`}
          render={
            <Link
              to="/solicitudes/$applicationId"
              params={{ applicationId: String(application.id) }}
              preload="intent"
            />
          }
        >
          {task.action}
          <ChevronRightIcon data-icon="inline-end" />
        </Button>
      </div>
      <DistrictProgress application={application} process={process} />
    </article>
  )
}

function candidacies(count: number): string {
  return `${count} ${count === 1 ? 'candidatura' : 'candidaturas'}`
}
