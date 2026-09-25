import { AlertCircleIcon } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { ApiError } from '#/features/sirc/api/client'

export function ApiErrorAlert({
  error,
  title = 'No fue posible completar la operación',
}: {
  error: unknown
  title?: string
}) {
  if (!error) return null

  const apiError =
    error instanceof ApiError
      ? error
      : new ApiError(
          error instanceof Error
            ? error.message
            : 'Ocurrió un error inesperado. Intenta nuevamente.',
          { status: 0 },
        )

  const validationMessages = Array.from(
    new Set(Object.values(apiError.validationErrors).flat()),
  ).filter((message) => message !== apiError.message)

  return (
    <Alert variant="destructive">
      <AlertCircleIcon />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>{apiError.message}</p>
        {validationMessages.length > 0 ? (
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-4">
            {validationMessages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        ) : null}
        {apiError.traceId ? (
          <p className="mt-2 font-mono text-xs">
            Referencia: {apiError.traceId}
          </p>
        ) : null}
      </AlertDescription>
    </Alert>
  )
}
