import { useQuery } from '@tanstack/react-query'
import {
  CheckCircle2Icon,
  CircleAlertIcon,
  ChevronDownIcon,
  Clock3Icon,
  InfoIcon,
  MinusCircleIcon,
  RotateCwIcon,
} from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '#/components/ui/collapsible'
import { Skeleton } from '#/components/ui/skeleton'
import { applicationComplianceQueryOptions } from '#/features/sirc/api/applications.api'
import {
  groupComplianceByElection,
  parityPartyLabel,
} from '#/features/sirc/lib/compliance-presentation'
import type { ReactNode } from 'react'
import type { ApplicationCompliance } from '#/features/sirc/types/application.types'

type YoungPersonReview = NonNullable<
  ApplicationCompliance['young_person_review']
>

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
    label: 'Sin mínimo obligatorio',
    icon: MinusCircleIcon,
    variant: 'outline',
  },
}

export function ApplicationCompliancePanel({
  applicationId,
  directPartyId,
  shared,
  lockVersion,
  territoryByRegistration,
}: {
  applicationId: number
  directPartyId: number | null
  shared: boolean
  lockVersion: number
  territoryByRegistration?: ReadonlyMap<number, string>
}) {
  const query = useQuery(applicationComplianceQueryOptions(applicationId))

  if (query.isLoading) return <ComplianceSkeleton />

  const summary = query.data
  if (!summary) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlertIcon aria-hidden="true" />
          <AlertTitle>No se pudo consultar el cumplimiento</AlertTitle>
          <AlertDescription>La captura sigue guardada.</AlertDescription>
        </Alert>
        <Button
          type="button"
          variant="outline"
          className="pointer-coarse:min-h-11"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          <RotateCwIcon aria-hidden="true" data-icon="inline-start" />
          Volver a consultar
        </Button>
      </div>
    )
  }

  const electionGroups = groupComplianceByElection(summary)
  return (
    <section className="@container/compliance flex min-w-0 flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">Revisión previa</h2>
        <p className="text-muted-foreground">
          El IEPC determina el cumplimiento de los requisitos.
        </p>
      </header>
      {query.isRefetchError ? (
        <Alert>
          <InfoIcon aria-hidden="true" />
          <AlertTitle>El resumen no se pudo actualizar</AlertTitle>
          <AlertDescription>
            Se muestran los últimos datos disponibles.
          </AlertDescription>
        </Alert>
      ) : null}

      <CaptureMetrics capture={summary.capture} shared={shared} />

      {electionGroups.map((group) => (
        <section key={group.type} className="flex min-w-0 flex-col gap-3">
          <h3 className="text-base font-semibold">
            {electionTypeLabel(group.type)}
          </h3>
          <div
            className={
              group.parity.length > 0 && group.measures.length > 0
                ? 'grid items-start gap-3 @4xl/compliance:grid-cols-2'
                : 'grid gap-3'
            }
          >
            {group.parity.length > 0 ? (
              <SummaryList
                title="Paridad"
                description="Mínimo de propietarias por partido."
                nested
                items={group.parity.map((item) => ({
                  key: String(item.political_party_id ?? 'independent'),
                  name: parityPartyLabel(item, directPartyId) ?? 'Propietarias',
                  detail:
                    item.status !== 'not_applicable' &&
                    item.minimum_female_candidates > 0 ? (
                      <MinimumCount
                        value={item.female_primary_candidates}
                        minimum={item.minimum_female_candidates}
                        unit="propietaria"
                      />
                    ) : (
                      item.message
                    ),
                  status: item.status,
                }))}
              />
            ) : null}
            {group.measures.length > 0 ? (
              <SummaryList
                title="Medidas compensatorias"
                description="Fórmulas capturadas frente al mínimo configurado."
                nested
                items={group.measures.map((item, index) => ({
                  key: `${item.code}:${index}`,
                  name: item.name === 'Joven' ? 'Persona joven' : item.name,
                  detail:
                    item.required_formulas > 0 ? (
                      <MinimumCount
                        value={item.registered_formulas}
                        minimum={item.required_formulas}
                        unit="fórmula"
                      />
                    ) : item.registered_formulas === 1 ? (
                      '1 fórmula capturada'
                    ) : (
                      `${item.registered_formulas} fórmulas capturadas`
                    ),
                  status: item.status,
                }))}
              />
            ) : null}
          </div>
        </section>
      ))}

      <Card size="sm">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <CardTitle>
              <h3>Postulación indígena</h3>
            </CardTitle>
            <StatusBadge status={summary.indigenous_requirement.status} />
          </div>
          <CardDescription>
            {summary.indigenous_requirement.message}
          </CardDescription>
        </CardHeader>
      </Card>
      {summary.young_person_review ? (
        <YoungPersonSummary
          review={summary.young_person_review}
          isCurrent={summary.young_person_review.lock_version === lockVersion}
          territoryByRegistration={territoryByRegistration}
        />
      ) : null}
    </section>
  )
}

function YoungPersonSummary({
  review,
  isCurrent,
  territoryByRegistration,
}: {
  review: YoungPersonReview
  isCurrent: boolean
  territoryByRegistration?: ReadonlyMap<number, string>
}) {
  const observations = review.formulas.filter(
    ({ status }) => status === 'observation' || status === 'pending_data',
  )
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h3>Postulación de personas jóvenes</h3>
        </CardTitle>
        <CardDescription>
          Fórmulas distritales de mayoría relativa · {review.reference}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!isCurrent ? (
          <p role="status" className="text-muted-foreground">
            La revisión previa está pendiente de actualizar.
          </p>
        ) : (
          <>
            <div className="grid gap-4 @3xl/compliance:grid-cols-2">
              <YoungPersonCount
                title={
                  review.scope === 'alliance'
                    ? 'Presentadas por el convenio'
                    : 'Fórmulas presentadas'
                }
                count={review.presented}
              />
              {review.current_draft ? (
                <YoungPersonCount
                  title="En este borrador"
                  count={review.current_draft}
                  draft
                />
              ) : null}
            </div>
            {observations.length > 0 ? (
              <Collapsible>
                <CollapsibleTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      className="group h-auto min-h-8 max-w-full py-1 whitespace-normal pointer-coarse:min-h-11"
                    />
                  }
                >
                  Observaciones por fórmula ({observations.length})
                  <ChevronDownIcon
                    aria-hidden="true"
                    data-icon="inline-end"
                    className="group-aria-expanded:rotate-180"
                  />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <ul className="mt-3 divide-y rounded-lg border">
                    {observations.map((formula) => (
                      <li
                        key={formula.registration_id}
                        className="flex flex-col gap-1 p-3"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">
                            {territoryByRegistration?.get(
                              formula.registration_id,
                            ) ?? `Fórmula n.º ${formula.registration_id}`}
                          </span>
                          <YoungPersonAttention level={formula.attention} />
                        </div>
                        <p className="text-muted-foreground">
                          {formula.message}
                        </p>
                      </li>
                    ))}
                  </ul>
                </CollapsibleContent>
              </Collapsible>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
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
    <div className="flex flex-col gap-2 border-l-2 pl-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-medium">{title}</h4>
        <YoungPersonAttention level={count.attention} />
      </div>
      <dl className="flex flex-wrap gap-x-5 gap-y-1">
        {!draft ? <CountDetail label="Mínimo" value={count.required} /> : null}
        <CountDetail label="Identificadas" value={count.identified} />
        <CountDetail
          label="Con actas verificadas"
          value={count.with_verified_birth_certificates}
        />
      </dl>
      {count.pending > 0 ? (
        <p className="text-sm text-muted-foreground tabular-nums">
          Por evaluar: {count.pending}
        </p>
      ) : count.status === 'pending_data' ? (
        <p className="text-xs text-muted-foreground">
          No hay fórmulas que se puedan evaluar.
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

function CaptureMetrics({
  capture,
  shared,
}: {
  capture: ApplicationCompliance['capture']
  shared: boolean
}) {
  const bySex = capture.by_sex
  const received = capture.received_documents
  const hasDocumentCount = received !== undefined
  return (
    <div className="grid gap-3 @3xl/compliance:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card
        className={hasDocumentCount ? undefined : '@3xl/compliance:col-span-2'}
      >
        <CardHeader>
          <CardTitle>
            <h3>Integrantes por sexo</h3>
          </CardTitle>
          {shared ? (
            <CardDescription>
              Incluye a todos los partidos del convenio.
            </CardDescription>
          ) : null}
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 @md/compliance:grid-cols-4">
            <Metric label="Mujeres" value={bySex.female} />
            <Metric label="Hombres" value={bySex.male} />
            <Metric label="No binario" value={bySex.non_binary} />
            <Metric label="Por capturar" value={bySex.pending} />
          </dl>
        </CardContent>
      </Card>
      {hasDocumentCount ? (
        <Card>
          <CardHeader>
            <CardTitle>
              <h3>Documentos de la solicitud</h3>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-4">
              <Metric label="Recibidos" value={received} />
              {capture.verified_documents !== undefined ? (
                <Metric
                  label="Verificados por el IEPC"
                  value={capture.verified_documents}
                />
              ) : null}
            </dl>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-2xl leading-none font-semibold tracking-tight tabular-nums">
        {value}
      </dd>
    </div>
  )
}

function CountDetail({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  )
}

function MinimumCount({
  value,
  minimum,
  unit,
}: {
  value: number
  minimum: number
  unit: string
}) {
  return (
    <>
      <strong className="font-semibold text-foreground tabular-nums">
        {value}
      </strong>
      {' de '}
      {minimum} {minimum === 1 ? unit : `${unit}s`}
    </>
  )
}

function SummaryList({
  title,
  description,
  items,
  nested = false,
}: {
  title: string
  description: string
  nested?: boolean
  items: Array<{
    key: string
    name: string
    detail: ReactNode
    status: ComplianceStatus
  }>
}) {
  const Heading = nested ? 'h4' : 'h3'
  return (
    <Card className="@container/rule gap-0 pb-0">
      <CardHeader className="border-b">
        <CardTitle>
          <Heading>{title}</Heading>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <ul className="divide-y">
          {items.map((item) => (
            <li
              key={item.key}
              className="grid justify-items-start gap-x-3 gap-y-1.5 px-4 py-3 @sm/rule:grid-cols-[minmax(0,1fr)_auto] @sm/rule:items-start"
            >
              <div className="flex flex-col gap-1">
                <span className="font-medium">{item.name}</span>
                <p className="text-sm text-muted-foreground">{item.detail}</p>
              </div>
              <StatusBadge status={item.status} />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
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
  if (type === 'gubernatorial') return 'Gubernatura'
  return 'Elección'
}

function ComplianceSkeleton() {
  return (
    <div className="flex flex-col gap-4" role="status">
      <span className="sr-only">Cargando el resumen de cumplimiento</span>
      <Skeleton className="h-5 w-36" aria-hidden="true" />
      <div className="grid gap-3 lg:grid-cols-2" aria-hidden="true">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    </div>
  )
}
