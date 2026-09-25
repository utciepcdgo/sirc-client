import {
  CheckCircle2Icon,
  CircleDotIcon,
  Clock3Icon,
  FileClockIcon,
  MessageSquareWarningIcon,
  RotateCcwIcon,
  XCircleIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { Badge } from '#/components/ui/badge'

type RegistrationStatusMeta = {
  label: string
  tone: 'outline' | 'information' | 'warning' | 'success' | 'error'
  icon: LucideIcon
}

const statusMeta: Record<string, RegistrationStatusMeta> = {
  draft: { label: 'Borrador', tone: 'outline', icon: FileClockIcon },
  submitted: { label: 'Presentada', tone: 'information', icon: CircleDotIcon },
  under_review: { label: 'En revisión', tone: 'information', icon: Clock3Icon },
  requirements_pending: {
    label: 'Con requerimiento',
    tone: 'warning',
    icon: MessageSquareWarningIcon,
  },
  correction_required: {
    label: 'Requiere atención',
    tone: 'warning',
    icon: MessageSquareWarningIcon,
  },
  correction_submitted: {
    label: 'Respuesta en revisión',
    tone: 'information',
    icon: RotateCcwIcon,
  },
  approved: { label: 'Procedente', tone: 'success', icon: CheckCircle2Icon },
  rejected: { label: 'Improcedente', tone: 'error', icon: XCircleIcon },
  cancelled: { label: 'Cancelada', tone: 'error', icon: XCircleIcon },
  superseded: { label: 'Sustituida', tone: 'outline', icon: RotateCcwIcon },
}

export function RegistrationStatusBadge({ status }: { status: string }) {
  const meta = statusMeta[status] ?? {
    label: 'Estado actualizado',
    tone: 'outline' as const,
    icon: CircleDotIcon,
  }
  const Icon = meta.icon

  return (
    <Badge variant={meta.tone}>
      <Icon aria-hidden="true" />
      {meta.label}
    </Badge>
  )
}
