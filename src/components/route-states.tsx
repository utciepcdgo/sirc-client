import { Link, useRouter } from '@tanstack/react-router'
import { CircleAlertIcon, FileQuestionIcon, RotateCwIcon } from 'lucide-react'

import { Button } from '#/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import { ApiError } from '#/features/sirc/api/client'

export function RouteNotFound() {
  return (
    <Empty className="min-h-[70dvh]">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FileQuestionIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle role="heading" aria-level={1}>
          Página no encontrada
        </EmptyTitle>
        <EmptyDescription>
          La dirección no existe o la página cambió de lugar.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button render={<Link to="/" />} nativeButton={false}>
          Volver a Inicio
        </Button>
      </EmptyContent>
    </Empty>
  )
}

export function RouteError({ error }: { error: unknown }) {
  const router = useRouter()
  const traceId = error instanceof ApiError ? error.traceId : null

  return (
    <Empty className="min-h-[70dvh]" role="alert">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CircleAlertIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle role="heading" aria-level={1}>
          No se pudo cargar la página
        </EmptyTitle>
        <EmptyDescription>
          Ocurrió un error al obtener la información. Si el problema continúa
          después de reintentar, se debe informar al área de soporte.
        </EmptyDescription>
        {traceId ? (
          <p className="font-mono text-xs text-muted-foreground">
            Referencia: {traceId}
          </p>
        ) : null}
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center">
        <Button type="button" onClick={() => void router.invalidate()}>
          <RotateCwIcon data-icon="inline-start" />
          Reintentar
        </Button>
        <Button variant="outline" render={<Link to="/" />} nativeButton={false}>
          Volver a Inicio
        </Button>
      </EmptyContent>
    </Empty>
  )
}
