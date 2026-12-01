import { Fragment } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  CheckCircle2Icon,
  CircleAlertIcon,
  ChevronDownIcon,
  Clock3Icon,
  InfoIcon,
  MinusCircleIcon,
  UsersRoundIcon,
} from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '#/components/ui/collapsible'
import { Separator } from '#/components/ui/separator'
import { Skeleton } from '#/components/ui/skeleton'
import { applicationComplianceQueryOptions } from '#/features/sirc/api/applications.api'
import {
  groupComplianceByElection,
  parityPartyLabel,
} from '#/features/sirc/lib/compliance-presentation'
import type { z } from 'zod'
import type { youngPersonReviewSchema } from '#/features/sirc/schemas/application.schemas'

type YoungPersonReview = z.infer<typeof youngPersonReviewSchema>

type ComplianceStatus =
  'met' | 'not_met' | 'in_progress' | 'not_applicable' | 'not_required'

const STATUS_META: Record<
  ComplianceStatus,
  {
    label: string
    icon: typeof CheckCircle2Icon
    variant: 'success' | 'warning' | 'information' | 'outline'
  }
> = {
  met: {
    label: 'Captura suficiente',
    icon: CheckCircle2Icon,
    variant: 'success',
  },
  not_met: {
    label: 'Pendiente',
    icon: CircleAlertIcon,
    variant: 'warning',
  },
  in_progress: {
    label: 'En proceso',
    icon: Clock3Icon,
    variant: 'information',
  },
  not_applicable: {
    label: 'No aplica',
    icon: MinusCircleIcon,
    variant: 'outline',
  },
  not_required: {
    label: 'Voluntaria / sin mínimo',
    icon: MinusCircleIcon,
    variant: 'outline',
  },
}

export function ApplicationCompliancePanel({
  applicationId,
  directPartyId,
  lockVersion,
  territoryByRegistration,
}: {
  applicationId: number
  directPartyId: number | null
  lockVersion: number
  territoryByRegistration?: ReadonlyMap<number, string>
}) {
  const query = useQuery(applicationComplianceQueryOptions(applicationId))

  if (query.isLoading) return <ComplianceSkeleton />

  if (query.isError || !query.data) {
    return (
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-sm">
            Cumplimiento de la solicitud
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <CircleAlertIcon aria-hidden="true" />
            <AlertTitle>No se pudo calcular el avance</AlertTitle>
            <AlertDescription>
              El resumen no está disponible. La información capturada permanece
              guardada.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  const summary = query.data
  const electionGroups = groupComplianceByElection(summary)
  const showElection = electionGroups.length > 1
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-base">Resumen de cumplimiento</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        <p className="text-muted-foreground">
          La acreditación de requisitos corresponde al IEPC.
        </p>
        {summary.capture.received_documents !== undefined ? (
          <p>
            Documentos recibidos: {summary.capture.received_documents}.{' '}
            Verificados por el IEPC: {summary.capture.verified_documents ?? 0}.
          </p>
        ) : null}
        <section
          aria-labelledby="capture-progress-title"
          className="flex flex-col gap-2"
        >
          <h3 id="capture-progress-title" className="font-medium">
            Integrantes por sexo
          </h3>
          <dl className="grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-4">
            <SexCount label="Mujeres" value={summary.capture.by_sex.female} />
            <SexCount label="Hombres" value={summary.capture.by_sex.male} />
            <SexCount
              label="No binario"
              value={summary.capture.by_sex.non_binary}
            />
            <SexCount
              label="Por capturar"
              value={summary.capture.by_sex.pending}
            />
          </dl>
        </section>

        {electionGroups.map((group) => (
          <Fragment key={group.type}>
            <Separator />
            <div className="flex flex-col gap-4">
              {showElection ? (
                <h3 className="font-semibold">
                  {electionTypeLabel(group.type)}
                </h3>
              ) : null}
              {group.parity.length > 0 ? (
                <SummaryList
                  title="Paridad"
                  nested={showElection}
                  items={group.parity.map((item) => ({
                    key: String(item.political_party_id ?? 'independent'),
                    name:
                      parityPartyLabel(item, directPartyId) ?? 'Propietarias',
                    detail:
                      item.minimum_female_candidates > 0
                        ? `${item.female_primary_candidates} de ${item.minimum_female_candidates} requeridas`
                        : item.message,
                    status: item.status,
                  }))}
                />
              ) : null}
              {group.measures.length > 0 ? (
                <SummaryList
                  title="Medidas compensatorias"
                  nested={showElection}
                  items={group.measures.map((item) => ({
                    key: item.code,
                    name: item.name === 'Joven' ? 'Persona joven' : item.name,
                    detail:
                      item.required_formulas > 0
                        ? `${item.registered_formulas} de ${item.required_formulas} fórmulas necesarias`
                        : undefined,
                    status: item.status,
                  }))}
                />
              ) : null}
            </div>
          </Fragment>
        ))}

        <Separator />
        <SummaryList
          title="Postulación indígena"
          items={[
            {
              key: 'indigenous',
              name: 'Declaraciones de esta solicitud',
              detail: summary.indigenous_requirement.message,
              status: summary.indigenous_requirement.status,
            },
          ]}
        />
        {summary.young_person_review ? (
          <>
            <Separator />
            {summary.young_person_review.lock_version === lockVersion ? (
              <YoungPersonSummary
                review={summary.young_person_review}
                territoryByRegistration={territoryByRegistration}
              />
            ) : (
              <section className="flex flex-col gap-1">
                <h3 className="font-medium">
                  Revisión previa de persona joven
                </h3>
                <p role="status" className="text-muted-foreground">
                  Resultado de la revisión previa pendiente de actualizar.
                </p>
              </section>
            )}
          </>
        ) : null}
      </CardContent>
    </Card>
  )
}

function YoungPersonSummary({
  review,
  territoryByRegistration,
}: {
  review: YoungPersonReview
  territoryByRegistration?: ReadonlyMap<number, string>
}) {
  const observations = review.formulas.filter(
    ({ status }) => status === 'observation' || status === 'pending_data',
  )
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h3 className="font-medium">Revisión previa de persona joven</h3>
        <p className="text-xs text-muted-foreground">
          Fórmulas distritales de mayoría relativa ({review.reference})
        </p>
      </div>
      <YoungPersonCount
        title={
          review.scope === 'alliance'
            ? 'Postulaciones presentadas del convenio'
            : 'Postulaciones presentadas'
        }
        count={review.presented}
      />
      {review.current_draft ? (
        <YoungPersonCount
          title="Borrador actual"
          count={review.current_draft}
          draft
        />
      ) : null}
      {observations.length ? (
        <Collapsible>
          <CollapsibleTrigger
            render={<Button type="button" variant="outline" size="sm" />}
          >
            Observaciones por fórmula ({observations.length})
            <ChevronDownIcon data-icon="inline-end" />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="mt-2 divide-y rounded-lg border">
              {observations.map((formula) => (
                <li
                  key={formula.registration_id}
                  className="flex flex-col gap-1 px-3 py-2"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">
                      {territoryByRegistration?.get(formula.registration_id) ??
                        `Fórmula n.º ${formula.registration_id}`}
                    </span>
                    <YoungPersonAttention level={formula.attention} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formula.message}
                  </p>
                </li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      ) : null}
    </section>
  )
}

function YoungPersonCount({
  title,
  count,
  draft = false,
}: {
  title: string
  count: YoungPersonReview['presented']
  draft?: boolean
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-medium">{title}</h4>
        <YoungPersonAttention level={count.attention} />
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">
        {!draft ? `Mínimo: ${count.required} · ` : null}Identificadas:{' '}
        {count.identified} · Con actas verificadas:{' '}
        {count.with_verified_birth_certificates}
      </p>
      {count.pending > 0 ? (
        <p className="text-xs text-muted-foreground tabular-nums">
          Pendientes de evaluación: {count.pending}
        </p>
      ) : count.status === 'pending_data' ? (
        <p className="text-xs text-muted-foreground">
          Sin fórmulas evaluables en este conjunto.
        </p>
      ) : null}
    </div>
  )
}

function YoungPersonAttention({
  level,
}: {
  level?: YoungPersonReview['presented']['attention']
}) {
  if (!level) return null
  const Icon = level === 'informational' ? InfoIcon : CircleAlertIcon
  return (
    <Badge variant={level === 'informational' ? 'information' : 'warning'}>
      <Icon aria-hidden="true" />
      {level === 'priority'
        ? 'Prioritario'
        : level === 'attention'
          ? 'Atención'
          : 'Informativo'}
    </Badge>
  )
}

function SexCount({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  )
}

function SummaryList({
  title,
  items,
  nested = false,
}: {
  title: string
  nested?: boolean
  items: Array<{
    key: string
    name?: string
    detail?: string
    status: ComplianceStatus
  }>
}) {
  const Heading = nested ? 'h4' : 'h3'
  return (
    <section className="flex flex-col gap-2">
      <Heading className="font-medium">{title}</Heading>
      <ul className="divide-y rounded-lg border">
        {items.map((item) => (
          <li
            key={item.key}
            className="grid justify-items-start gap-2 px-3 py-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto] sm:items-center sm:gap-4"
          >
            <span className="min-w-0 font-medium">{item.name}</span>
            {item.detail ? (
              <p className="text-sm leading-relaxed text-muted-foreground tabular-nums">
                {item.detail}
              </p>
            ) : (
              <span aria-hidden="true" className="hidden sm:block" />
            )}
            <StatusBadge status={item.status} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function StatusBadge({ status }: { status: ComplianceStatus }) {
  const meta = STATUS_META[status]
  const Icon = meta.icon
  return (
    <Badge variant={meta.variant}>
      <Icon aria-hidden="true" />
      {meta.label}
    </Badge>
  )
}

function electionTypeLabel(type: string) {
  if (type === 'legislative') return 'Diputaciones'
  if (type === 'municipal') return 'Ayuntamientos'
  return 'Elección'
}

function ComplianceSkeleton() {
  return (
    <Card aria-label="Calculando el cumplimiento de la solicitud">
      <CardHeader className="border-b">
        <div className="flex items-center gap-2">
          <UsersRoundIcon
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          <Skeleton className="h-4 w-44" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-16 w-full" />
      </CardContent>
    </Card>
  )
}
