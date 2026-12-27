import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { EllipsisIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '#/components/ui/alert-dialog'
import { Button } from '#/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'
import { Spinner } from '#/components/ui/spinner'
import { applicationDraftMutationOptions } from '#/features/sirc/api/applications.api'
import { ApiError } from '#/features/sirc/api/client'
import { sircQueryKeys } from '#/features/sirc/api/context.api'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'

export function ApplicationDraftRegistrationActions({
  applicationId,
  registrationId,
  lockVersion,
  label,
  isSubstitution,
}: {
  applicationId: number
  registrationId: number
  lockVersion: number
  label: string
  isSubstitution: boolean
}) {
  const queryClient = useQueryClient()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const [confirmedVersion, setConfirmedVersion] = useState<number | null>(null)
  const mutation = useMutation({
    ...applicationDraftMutationOptions(queryClient),
    retry: false,
  })
  const conflict =
    (confirmedVersion !== null && confirmedVersion !== lockVersion) ||
    (mutation.error instanceof ApiError &&
      mutation.error.code === 'DRAFT_VERSION_CONFLICT')

  async function removeRegistration() {
    if (confirmedVersion === null || mutation.isPending || conflict) return

    try {
      await mutation.mutateAsync({
        applicationId,
        payload: {
          lock_version: confirmedVersion,
          remove_registration_ids: [registrationId],
        },
      })
      setConfirmedVersion(null)
      void queryClient.invalidateQueries({
        queryKey: [...sircQueryKeys.applications(), 'list'],
      })
      toast.success('Candidatura quitada del borrador.')
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === 'DRAFT_VERSION_CONFLICT'
      ) {
        void queryClient.invalidateQueries({
          queryKey: sircQueryKeys.application(applicationId),
        })
      }
    }
  }

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          ref={triggerRef}
          aria-label={`Acciones de la candidatura: ${label}`}
          render={
            <Button
              variant="outline"
              size="icon-sm"
              className="shrink-0 self-end sm:self-center"
            />
          }
        >
          <EllipsisIcon aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => {
                mutation.reset()
                setConfirmedVersion(lockVersion)
              }}
            >
              <Trash2Icon aria-hidden="true" />
              Quitar del borrador
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={confirmedVersion !== null}
        onOpenChange={(open, details) => {
          if (!open && mutation.isPending) {
            details.cancel()
            return
          }
          if (!open) setConfirmedVersion(null)
        }}
      >
        <AlertDialogContent initialFocus={cancelRef} finalFocus={triggerRef}>
          <AlertDialogHeader>
            <AlertDialogTitle>Quitar del borrador: {label}</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminarán los datos y documentos de esta candidatura.{' '}
              {isSubstitution
                ? 'La candidatura anterior no cambiará.'
                : 'Las demás candidaturas de la solicitud no cambiarán.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ApiErrorAlert
            title="No se quitó la candidatura"
            error={
              conflict
                ? new Error(
                    'El borrador cambió. Para quitar la candidatura, se debe cerrar este aviso y confirmar con los datos actualizados.',
                  )
                : mutation.error
            }
          />
          <AlertDialogFooter>
            <AlertDialogCancel ref={cancelRef} disabled={mutation.isPending}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              type="button"
              variant="destructive"
              disabled={mutation.isPending || conflict}
              onClick={() => void removeRegistration()}
            >
              {mutation.isPending ? <Spinner data-icon="inline-start" /> : null}
              {mutation.isPending
                ? 'Quitando candidatura…'
                : 'Quitar del borrador'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
