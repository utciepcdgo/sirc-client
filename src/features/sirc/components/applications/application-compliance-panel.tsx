import { useQuery } from '@tanstack/react-query'
import {
  CheckCircle2Icon,
  CircleAlertIcon,
  Clock3Icon,
  MinusCircleIcon,
  UsersRoundIcon,
} from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Badge } from '#/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { Separator } from '#/components/ui/separator'
import { Skeleton } from '#/components/ui/skeleton'
import { applicationComplianceQueryOptions } from '#/features/sirc/api/applications.api'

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
}: {
  applicationId: number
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
  const captureComplete =
    summary.capture.expected_people > 0 &&
    summary.capture.captured_people >= summary.capture.expected_people

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-sm">
            Cumplimiento de la solicitud
          </CardTitle>
          <Badge variant={captureComplete ? 'success' : 'information'}>
            {captureComplete ? (
              <CheckCircle2Icon aria-hidden="true" />
            ) : (
              <Clock3Icon aria-hidden="true" />
            )}
            {captureComplete ? 'Integrantes capturados' : 'Captura en curso'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        <p className="text-muted-foreground">
          Compara la captura con las cantidades configuradas. No acredita
          requisitos ni sustituye la revisión del IEPC.
        </p>
        {summary.capture.received_documents !== undefined ? (
          <p>
            Documentos recibidos: {summary.capture.received_documents}.{' '}
            Verificados por el IEPC: {summary.capture.verified_documents ?? 0}.
          </p>
        ) : null}
        <section aria-labelledby="capture-progress-title" className="space-y-3">
          <div>
            <h3 id="capture-progress-title" className="font-medium">
              Personas de las fórmulas
            </h3>
            <p className="mt-1 text-muted-foreground">
              {summary.capture.captured_people} de{' '}
              {summary.capture.expected_people} personas capturadas
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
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

        {summary.parity.length > 0 ? (
          <>
            <Separator />
            <SummaryList
              title="Paridad por partido político"
              items={summary.parity.map((item) => ({
                key: `${item.political_party_id ?? 'independent'}-${item.election_type}`,
                name: `${item.political_party_name} · ${electionTypeLabel(item.election_type)}`,
                detail: item.message,
                status: item.status,
              }))}
            />
          </>
        ) : null}

        {summary.affirmative_actions.length > 0 ? (
          <>
            <Separator />
            <SummaryList
              title="Medidas compensatorias"
              items={summary.affirmative_actions.map((item) => ({
                key: `${item.code}-${item.election_type}`,
                name: `${item.name} · ${electionTypeLabel(item.election_type)}`,
                detail:
                  item.required_formulas > 0
                    ? `${item.registered_formulas} de ${item.required_formulas} fórmulas necesarias. ${item.message}`
                    : item.message,
                status: item.status,
              }))}
            />
          </>
        ) : null}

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
      </CardContent>
    </Card>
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
}: {
  title: string
  items: Array<{
    key: string
    name: string
    detail: string
    status: ComplianceStatus
  }>
}) {
  return (
    <section className="space-y-3">
      <h3 className="font-medium">{title}</h3>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.key} className="space-y-1.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="min-w-0 font-medium leading-snug">{item.name}</p>
              <StatusBadge status={item.status} />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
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
