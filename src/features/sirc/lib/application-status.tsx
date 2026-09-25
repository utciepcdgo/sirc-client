import {
  CheckCircle2Icon,
  CircleDashedIcon,
  CircleDotIcon,
  Clock3Icon,
  TriangleAlertIcon,
  XCircleIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { Badge } from '#/components/ui/badge'

export type ApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'requirements_pending'
  | 'resolved'
  | 'cancelled'

type StatusMeta = {
  label: string
  icon: LucideIcon
  title: string
  description: string
  /**
   * Soft semantic tint aligned with sii-client. Color communicates sentiment
   * (neutral / in-motion / attention / done / danger); the icon and label
   * carry identity, so state never depends on color alone.
   */
  tone: 'outline' | 'information' | 'warning' | 'success' | 'error'
}

export const applicationStatusMeta: Record<ApplicationStatus, StatusMeta> = {
  draft: {
    label: 'Borrador',
    icon: CircleDashedIcon,
    tone: 'outline',
    title: 'Solicitud en preparación',
    description:
      'La solicitud todavía admite cambios y no ha sido presentada al IEPC.',
  },
  submitted: {
    label: 'Presentada',
    icon: CircleDotIcon,
    tone: 'information',
    title: 'Solicitud recibida por el IEPC',
    description:
      'La presentación quedó registrada. Conserva el folio y el hash de integridad para identificar este envío.',
  },
  under_review: {
    label: 'En revisión',
    icon: Clock3Icon,
    tone: 'information',
    title: 'Revisión en curso',
    description:
      'El IEPC está revisando las candidaturas y documentos incluidos en esta solicitud.',
  },
  requirements_pending: {
    label: 'Con requerimientos',
    icon: TriangleAlertIcon,
    tone: 'warning',
    title: 'La solicitud requiere atención',
    description:
      'El IEPC emitió al menos un requerimiento. Revisa cada candidatura para conocer lo solicitado y su fecha límite.',
  },
  resolved: {
    label: 'Resuelta',
    icon: CheckCircle2Icon,
    tone: 'success',
    title: 'La revisión ha concluido',
    description:
      'Consulta el resultado de cada candidatura para conocer las determinaciones emitidas por el IEPC.',
  },
  cancelled: {
    label: 'Cancelada',
    icon: XCircleIcon,
    tone: 'error',
    title: 'Solicitud cancelada',
    description:
      'Esta solicitud dejó de continuar en el procedimiento. Sus datos permanecen disponibles para consulta.',
  },
}

const unknownApplicationStatusMeta: StatusMeta = {
  label: 'Estado actualizado',
  icon: CircleDotIcon,
  tone: 'outline',
  title: 'El estado de la solicitud cambió',
  description:
    'Vuelve a consultar el expediente o comunícate con el IEPC si necesitas conocer el siguiente paso.',
}

export function getApplicationStatusMeta(status: string): StatusMeta {
  return (
    (applicationStatusMeta as Record<string, StatusMeta | undefined>)[status] ??
    unknownApplicationStatusMeta
  )
}

/** Ordered options for filters and selects, from the single source of truth. */
export const applicationStatusOptions = (
  Object.keys(applicationStatusMeta) as ApplicationStatus[]
).map((value) => ({ value, label: applicationStatusMeta[value].label }))

export function ApplicationStatusBadge({ status }: { status: string }) {
  const meta = getApplicationStatusMeta(status)

  const Icon = meta.icon

  return (
    <Badge variant={meta.tone}>
      <Icon aria-hidden="true" />
      {meta.label}
    </Badge>
  )
}
