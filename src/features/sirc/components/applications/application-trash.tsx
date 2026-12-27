import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ClockIcon, RotateCcwIcon, Trash2Icon } from 'lucide-react'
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
  AlertDialogTrigger,
} from '#/components/ui/alert-dialog'
import { Button } from '#/components/ui/button'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '#/components/ui/sheet'
import { Spinner } from '#/components/ui/spinner'
import {
  applicationTrashQueryOptions,
  moveDraftToTrash,
  restoreDraftFromTrash,
} from '#/features/sirc/api/application-trash.api'
import { sircQueryKeys } from '#/features/sirc/api/context.api'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import { formatRegistrationDeadline } from '#/features/sirc/lib/registration-countdown'

export function MoveDraftToTrashButton({
  draftId,
  onMoved,
}: {
  draftId: number
  onMoved: () => void
}) {
  const [open, setOpen] = useState(false)
  const client = useQueryClient()
  const move = useMutation({
    mutationFn: moveDraftToTrash,
    onSuccess: async () => {
      setOpen(false)
      client.removeQueries({ queryKey: sircQueryKeys.application(draftId) })
      onMoved()
      await client.invalidateQueries({ queryKey: sircQueryKeys.applications() })
      toast.success('Borrador enviado a la papelera.')
    },
  })

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (move.isPending) return
        if (next) move.reset()
        setOpen(next)
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Mover el borrador n.º ${draftId} a la papelera`}
            title="Mover a la papelera"
          />
        }
      >
        <Trash2Icon aria-hidden="true" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            ¿Mover el borrador n.º {draftId} a la papelera?
          </AlertDialogTitle>
          <AlertDialogDescription>
            El borrador, sus datos y sus archivos se pueden restaurar durante
            dos días naturales. Después se eliminarán de forma permanente.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ApiErrorAlert error={move.error} title="No se movió el borrador" />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={move.isPending}>
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="destructive"
            disabled={move.isPending}
            onClick={() => move.mutate(draftId)}
          >
            {move.isPending ? <Spinner data-icon="inline-start" /> : null}
            Mover a la papelera
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function ApplicationTrash() {
  const [open, setOpen] = useState(false)
  const [page, setPage] = useState(1)
  const client = useQueryClient()
  const trash = useQuery({
    ...applicationTrashQueryOptions(page),
    enabled: open,
    refetchInterval: open ? 60_000 : false,
  })
  const restore = useMutation({
    mutationFn: restoreDraftFromTrash,
    onSuccess: async () => {
      if (page > 1 && trash.data?.data.length === 1) setPage(page - 1)
      await client.invalidateQueries({ queryKey: sircQueryKeys.applications() })
      toast.success('Borrador restaurado.')
    },
  })
  const drafts = trash.data?.data ?? []
  const lastPage = trash.data?.last_page ?? 1

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (restore.isPending) return
        if (next) {
          setPage(1)
          restore.reset()
        }
        setOpen(next)
      }}
    >
      <SheetTrigger render={<Button variant="outline" type="button" />}>
        <Trash2Icon data-icon="inline-start" aria-hidden="true" />
        Papelera
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md motion-reduce:transition-none"
      >
        <SheetHeader className="gap-2 border-b">
          <SheetTitle>Papelera de borradores</SheetTitle>
          <SheetDescription>
            Los borradores permanecen dos días naturales en la papelera antes
            de eliminarse de forma permanente.
          </SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4">
          {trash.isPending ? (
            <p role="status" className="flex items-center gap-2 py-4">
              <Spinner aria-hidden="true" /> Cargando borradores…
            </p>
          ) : trash.isError ? (
            <div className="flex flex-col items-start gap-3 py-4">
              <ApiErrorAlert
                error={trash.error}
                title="No se pudo abrir la papelera"
              />
              <Button variant="outline" onClick={() => void trash.refetch()}>
                Reintentar
              </Button>
            </div>
          ) : drafts.length === 0 ? (
            <Empty className="min-h-48">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Trash2Icon />
                </EmptyMedia>
                <EmptyTitle>
                  {page === 1
                    ? 'La papelera está vacía'
                    : 'No hay borradores en esta página'}
                </EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            <ul className="divide-y" aria-label="Borradores en la papelera">
              {drafts.map((draft) => (
                <li
                  key={draft.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-4"
                >
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="font-medium tabular-nums">
                      Borrador n.º {draft.id}
                    </p>
                    <p className="wrap-anywhere text-muted-foreground">
                      {draft.process_name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                      {draft.registrations_count}{' '}
                      {draft.registrations_count === 1
                        ? 'candidatura'
                        : 'candidaturas'}
                      {' · '}
                      {draft.members_count}{' '}
                      {draft.members_count === 1 ? 'integrante' : 'integrantes'}
                    </p>
                    <p className="mt-2 flex items-start gap-1.5 tabular-nums">
                      <ClockIcon
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-warning"
                      />
                      <span>
                        Se puede restaurar hasta el{' '}
                        <time dateTime={draft.expires_at}>
                          {formatRegistrationDeadline(
                            Date.parse(draft.expires_at),
                            draft.timezone,
                          )}
                        </time>
                      </span>
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    type="button"
                    disabled={restore.isPending}
                    aria-label={`Restaurar el borrador n.º ${draft.id}`}
                    onClick={() => restore.mutate(draft.id)}
                  >
                    {restore.isPending && restore.variables === draft.id ? (
                      <Spinner data-icon="inline-start" />
                    ) : (
                      <RotateCcwIcon
                        data-icon="inline-start"
                        aria-hidden="true"
                      />
                    )}
                    Restaurar
                  </Button>
                  {restore.variables === draft.id && restore.isError ? (
                    <div className="w-full">
                      <ApiErrorAlert
                        error={restore.error}
                        title="No se restauró el borrador"
                      />
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
        <SheetFooter className="border-t">
          {page > 1 || lastPage > 1 ? (
            <nav
              aria-label="Páginas de la papelera"
              className="flex items-center justify-between gap-2"
            >
              <Button
                variant="ghost"
                disabled={page === 1 || restore.isPending}
                onClick={() => setPage(page - 1)}
              >
                Anterior
              </Button>
              <span className="text-sm text-muted-foreground tabular-nums">
                Página {page}
              </span>
              <Button
                variant="ghost"
                disabled={page >= lastPage || restore.isPending}
                onClick={() => setPage(page + 1)}
              >
                Siguiente
              </Button>
            </nav>
          ) : null}
          <SheetClose
            render={<Button variant="outline" type="button" />}
            disabled={restore.isPending}
          >
            Cerrar
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
