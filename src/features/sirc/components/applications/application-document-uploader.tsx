import { useId, useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  CheckCircle2Icon,
  FileIcon,
  FileWarningIcon,
  LoaderCircleIcon,
  PaperclipIcon,
  UploadIcon,
  XIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from '#/components/ui/attachment'
import { Badge } from '#/components/ui/badge'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Spinner } from '#/components/ui/spinner'
import { uploadApplicationDocument } from '#/features/sirc/api/documents.api'
import { sircQueryKeys } from '#/features/sirc/api/context.api'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'

type Document = {
  id: number
  type: string
  original_name?: string
  name?: string
  status: string
  version?: number
}

export function ApplicationDocumentUploader({
  applicationId,
  ownerType,
  ownerId,
  type,
  label,
  description,
  required = false,
  requirement = 'required',
  documents,
  allowedFiles,
  maxBytes,
  disabled = false,
}: {
  applicationId: number
  ownerType: 'application' | 'registration' | 'member'
  ownerId: number
  type: string
  label: string
  description?: string | null
  required?: boolean
  requirement?: 'required' | 'conditional' | 'optional'
  documents: Document[]
  allowedFiles: Record<string, string[]>
  maxBytes: number
  disabled?: boolean
}) {
  const inputId = useId()
  const queryClient = useQueryClient()
  const [file, setFile] = useState<File | null>(null)
  const [inputRevision, setInputRevision] = useState(0)
  const [localError, setLocalError] = useState<string | null>(null)
  const mutation = useMutation({
    mutationFn: uploadApplicationDocument,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: sircQueryKeys.application(applicationId),
      })
      setFile(null)
      setLocalError(null)
      setInputRevision((revision) => revision + 1)
      toast.success(`Archivo cargado: ${label}.`)
    },
  })
  const current = useMemo(
    () =>
      documents
        .filter((document) => document.type === type)
        .reduce<Document | null>(
          (latest, document) =>
            latest === null || (document.version ?? 0) > (latest.version ?? 0)
              ? document
              : latest,
          null,
        ),
    [documents, type],
  )
  const accepted = Object.entries(allowedFiles)
    .flatMap(([extension, mimeTypes]) => [`.${extension}`, ...mimeTypes])
    .join(',')
  const selectedOrCurrentName =
    file?.name ??
    current?.original_name ??
    current?.name ??
    (current ? `Documento #${current.id}` : null)
  const attachmentState = mutation.isPending
    ? 'uploading'
    : localError !== null || mutation.isError
      ? 'error'
      : file !== null
        ? 'idle'
        : current?.status === 'ready'
          ? 'done'
          : 'idle'

  const attachmentDescription = mutation.isPending
    ? 'Cargando archivo…'
    : localError
      ? localError
      : mutation.isError
        ? 'No se pudo cargar el archivo.'
        : file
          ? `${formatFileType(file)} · ${formatBytes(file.size)} · listo para cargar`
          : current?.status === 'ready'
            ? 'Archivo cargado correctamente'
            : 'Sin archivo seleccionado'

  function selectFile(selected: File | undefined) {
    setLocalError(null)
    if (!selected) {
      setFile(null)
      return
    }
    if (selected.size > maxBytes) {
      setFile(null)
      setLocalError(`El archivo supera el máximo de ${formatBytes(maxBytes)}.`)
      return
    }
    const extension = selected.name.split('.').pop()?.toLowerCase() ?? ''
    if (
      selected.type.length === 0 ||
      !Object.hasOwn(allowedFiles, extension) ||
      !allowedFiles[extension].includes(selected.type)
    ) {
      setFile(null)
      setLocalError('El formato del archivo no está permitido.')
      return
    }
    setFile(selected)
  }

  return (
    <Field data-invalid={localError !== null || mutation.isError}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <FieldLabel htmlFor={inputId}>
          {label}
          {required ? ' *' : ''}
        </FieldLabel>
        {current?.status === 'ready' ? (
          <Badge variant="success">
            <CheckCircle2Icon aria-hidden="true" />
            Cargado
          </Badge>
        ) : (
          <Badge
            variant={
              requirement === 'required'
                ? 'warning'
                : requirement === 'conditional'
                  ? 'information'
                  : 'outline'
            }
          >
            {requirement === 'required'
              ? 'Obligatorio'
              : requirement === 'conditional'
                ? 'Obligatorio en este caso'
                : 'Opcional'}
          </Badge>
        )}
      </div>
      <Input
        key={inputRevision}
        id={inputId}
        type="file"
        className="sr-only"
        accept={accepted}
        disabled={disabled || mutation.isPending}
        aria-invalid={localError !== null || mutation.isError}
        onChange={(event) => selectFile(event.target.files?.[0])}
      />
      <Attachment state={attachmentState} className="w-full">
        <AttachmentMedia>
          {mutation.isPending ? (
            <Spinner />
          ) : localError !== null || mutation.isError ? (
            <FileWarningIcon aria-hidden="true" />
          ) : current?.status === 'ready' && file === null ? (
            <CheckCircle2Icon aria-hidden="true" />
          ) : (
            <FileIcon aria-hidden="true" />
          )}
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>
            {selectedOrCurrentName ?? 'Sin archivo seleccionado'}
          </AttachmentTitle>
          <AttachmentDescription>{attachmentDescription}</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          {file ? (
            <AttachmentAction
              type="button"
              aria-label={`Quitar ${file.name}`}
              disabled={disabled || mutation.isPending}
              onClick={() => selectFile(undefined)}
            >
              <XIcon aria-hidden="true" />
            </AttachmentAction>
          ) : null}
          <AttachmentAction
            render={<label htmlFor={inputId} />}
            nativeButton={false}
            size="sm"
            aria-label={
              current?.status === 'ready'
                ? `Seleccionar un reemplazo para ${selectedOrCurrentName}`
                : `Seleccionar archivo para ${label}`
            }
            aria-disabled={disabled || mutation.isPending}
          >
            <PaperclipIcon data-icon="inline-start" />
            {current?.status === 'ready' ? 'Reemplazar' : 'Seleccionar'}
          </AttachmentAction>
          {file ? (
            <AttachmentAction
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || mutation.isPending}
              onClick={() =>
                mutation.mutate({ ownerType, ownerId, type, file })
              }
            >
              {mutation.isPending ? (
                <LoaderCircleIcon
                  data-icon="inline-start"
                  className="animate-spin"
                />
              ) : (
                <UploadIcon data-icon="inline-start" />
              )}
              Cargar
            </AttachmentAction>
          ) : null}
        </AttachmentActions>
      </Attachment>
      <FieldDescription>
        {description ? `${description} ` : null}
        {formatNames(allowedFiles)} · máximo {formatBytes(maxBytes)}.
      </FieldDescription>
      <FieldError>{localError}</FieldError>
      <ApiErrorAlert error={mutation.error} title={`No se cargó ${label}`} />
    </Field>
  )
}

function formatBytes(bytes: number): string {
  return `${Math.ceil(bytes / 1024 / 1024)} MB`
}

function formatNames(allowedFiles: Record<string, string[]>): string {
  return Object.keys(allowedFiles)
    .map((extension) => extension.toUpperCase())
    .join(', ')
}

function formatFileType(file: File): string {
  return file.name.split('.').pop()?.toUpperCase() ?? 'ARCHIVO'
}
