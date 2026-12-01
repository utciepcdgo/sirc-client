import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  CheckCircle2Icon,
  FileIcon,
  EyeIcon,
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
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Spinner } from '#/components/ui/spinner'
import { uploadApplicationDocument } from '#/features/sirc/api/documents.api'
import { sircQueryKeys } from '#/features/sirc/api/context.api'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import { DocumentFilePond } from '#/features/sirc/components/applications/document-file-pond'
import { DocumentPreviewDialog } from '#/features/sirc/components/shared/document-preview-dialog'
import { isPdfDocument } from '#/features/sirc/lib/document-preview'
import type { DocumentUploadProgress } from '#/features/sirc/api/documents.api'
import type { DocumentPreviewSource } from '#/features/sirc/lib/document-preview'

type Document = {
  id: number
  type: string
  original_name?: string
  name?: string
  mime_type?: string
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
  const labelId = `${inputId}-label`
  const descriptionId = `${inputId}-description`
  const pickerId = `${inputId}-picker`
  const replacementNoticeId = `${inputId}-replacement-notice`
  const nativeFileInput = useRef<HTMLInputElement>(null)
  const uploadButton = useRef<HTMLButtonElement>(null)
  const queryClient = useQueryClient()
  const [file, setFile] = useState<File | null>(null)
  const [replacementOpen, setReplacementOpen] = useState(false)
  const [filePondReady, setFilePondReady] = useState(false)
  const [progress, setProgress] = useState<DocumentUploadProgress | null>(null)
  const [preview, setPreview] = useState<DocumentPreviewSource | null>(null)
  const [pickerRevision, setPickerRevision] = useState(0)
  const [localError, setLocalError] = useState<string | null>(null)
  const mutation = useMutation({
    mutationFn: uploadApplicationDocument,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: sircQueryKeys.application(applicationId),
      })
      setFile(null)
      setReplacementOpen(false)
      setLocalError(null)
      resetPicker()
      toast.success(
        replacementOpen ? 'Archivo reemplazado.' : `Archivo cargado: ${label}.`,
      )
    },
  })
  useEffect(() => {
    if (file) uploadButton.current?.focus()
  }, [file])

  const current = useMemo(
    () =>
      documents
        .filter(
          (document) => document.type === type && document.status === 'ready',
        )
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
  const currentName =
    current?.original_name ??
    current?.name ??
    (current ? `Documento #${current.id}` : null)
  const replacing = current !== null && replacementOpen && !disabled
  const pickerVisible = !disabled && (current === null || replacing)
  const canPickFile = pickerVisible && file === null && !mutation.isPending
  const pickerDescription = replacing
    ? `${replacementNoticeId} ${descriptionId}`
    : descriptionId
  const filePondActive = canPickFile && filePondReady
  const attachmentState = mutation.isPending
    ? progress?.phase === 'confirming'
      ? 'processing'
      : 'uploading'
    : localError !== null || mutation.isError
      ? 'error'
      : file !== null
        ? 'idle'
        : current !== null
          ? 'done'
          : 'idle'

  const attachmentDescription = mutation.isPending
    ? progress?.phase === 'confirming'
      ? 'Confirmando la recepción…'
      : progress?.phase === 'uploading'
        ? `Cargando archivo · ${progress.percentage} %`
        : 'Cargando archivo…'
    : localError
      ? localError
      : mutation.isError
        ? 'No se pudo cargar el archivo.'
        : file
          ? replacing
            ? 'Reemplazo listo para cargar'
            : `${formatFileType(file)} · ${formatBytes(file.size)} · listo para cargar`
          : current !== null
            ? 'Archivo cargado correctamente'
            : 'Sin archivo seleccionado'

  function resetPicker() {
    setFilePondReady(false)
    setPickerRevision((revision) => revision + 1)
  }

  function selectFile(selected: File | undefined) {
    if (disabled || mutation.isPending) return
    if (selected && !canPickFile) return
    resetPicker()
    mutation.reset()
    setProgress(null)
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
    <Field
      className="min-w-0"
      data-invalid={localError !== null || mutation.isError}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 self-start">
        <FieldLabel
          id={labelId}
          htmlFor={!filePondActive && canPickFile ? inputId : undefined}
        >
          <strong className="text-base leading-snug font-semibold">
            {label}
            {required ? ' *' : ''}
          </strong>
        </FieldLabel>
        {current !== null ? (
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
      <FieldContent className="min-w-0 gap-2">
        {!filePondActive && canPickFile ? (
          <Input
            ref={nativeFileInput}
            key={pickerRevision}
            id={inputId}
            type="file"
            className="sr-only"
            tabIndex={-1}
            accept={accepted}
            aria-describedby={pickerDescription}
            aria-invalid={localError !== null || mutation.isError}
            onChange={(event) => selectFile(event.target.files?.[0])}
          />
        ) : null}
        <Attachment
          state={attachmentState}
          className="w-full"
          hidden={
            current === null && file === null && (filePondActive || disabled)
          }
        >
          <AttachmentMedia>
            {mutation.isPending ? (
              <Spinner />
            ) : localError !== null || mutation.isError ? (
              <FileWarningIcon aria-hidden="true" />
            ) : current !== null && file === null ? (
              <CheckCircle2Icon aria-hidden="true" />
            ) : (
              <FileIcon aria-hidden="true" />
            )}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>
              {currentName ?? file?.name ?? 'Sin archivo seleccionado'}
            </AttachmentTitle>
            <AttachmentDescription>
              {attachmentDescription}
            </AttachmentDescription>
            {replacing && file ? (
              <AttachmentDescription title={file.name}>
                Archivo nuevo: {file.name}
              </AttachmentDescription>
            ) : null}
          </AttachmentContent>
          <AttachmentActions className="min-w-0 max-w-full flex-wrap">
            {file && isPdfDocument(file.name, file.type) ? (
              <AttachmentAction
                type="button"
                size="sm"
                aria-haspopup="dialog"
                onClick={() => setPreview({ kind: 'local', file })}
              >
                <EyeIcon data-icon="inline-start" />
                Vista previa
              </AttachmentAction>
            ) : null}
            {current !== null &&
            isPdfDocument(
              current.original_name ?? current.name ?? '',
              current.mime_type,
            ) ? (
              <AttachmentAction
                type="button"
                size="sm"
                aria-haspopup="dialog"
                onClick={() =>
                  setPreview({
                    kind: 'stored',
                    id: current.id,
                    name:
                      current.original_name ??
                      current.name ??
                      `Documento ${current.id}.pdf`,
                  })
                }
              >
                <EyeIcon data-icon="inline-start" />
                {file ? 'Ver archivo cargado' : 'Ver documento'}
              </AttachmentAction>
            ) : null}
            {file && !replacing ? (
              <AttachmentAction
                type="button"
                aria-label={`Quitar ${file.name}`}
                disabled={disabled || mutation.isPending}
                onClick={() => selectFile(undefined)}
              >
                <XIcon aria-hidden="true" />
              </AttachmentAction>
            ) : null}
            {current !== null && !disabled ? (
              <AttachmentAction
                type="button"
                size="sm"
                aria-expanded={replacing}
                aria-controls={pickerId}
                disabled={mutation.isPending}
                onClick={() => {
                  if (replacing) selectFile(undefined)
                  else resetPicker()
                  setReplacementOpen(!replacing)
                }}
              >
                {replacing ? (
                  <XIcon data-icon="inline-start" />
                ) : (
                  <PaperclipIcon data-icon="inline-start" />
                )}
                {replacing ? 'Cancelar reemplazo' : 'Reemplazar'}
              </AttachmentAction>
            ) : null}
            {!filePondActive && canPickFile ? (
              <AttachmentAction
                type="button"
                variant="default"
                size="lg"
                className="min-h-11 max-w-full whitespace-normal"
                data-sirc-file-select=""
                aria-label={`Seleccionar archivo: ${label}`}
                aria-describedby={pickerDescription}
                onClick={() => nativeFileInput.current?.click()}
              >
                <PaperclipIcon data-icon="inline-start" />
                Seleccionar archivo
              </AttachmentAction>
            ) : null}
            {file ? (
              <AttachmentAction
                ref={uploadButton}
                type="button"
                variant="outline"
                size="sm"
                aria-describedby={replacing ? replacementNoticeId : undefined}
                disabled={disabled || mutation.isPending}
                onClick={() => {
                  setProgress(null)
                  mutation.mutate({
                    ownerType,
                    ownerId,
                    type,
                    file,
                    onProgress: setProgress,
                  })
                }}
              >
                {mutation.isPending ? (
                  <LoaderCircleIcon
                    data-icon="inline-start"
                    className="animate-spin"
                  />
                ) : (
                  <UploadIcon data-icon="inline-start" />
                )}
                {mutation.isError
                  ? 'Reintentar carga'
                  : replacing
                    ? 'Cargar reemplazo'
                    : 'Cargar'}
              </AttachmentAction>
            ) : null}
          </AttachmentActions>
        </Attachment>
        {!disabled ? (
          <div
            data-sirc-document-picker-slot=""
            id={pickerId}
            hidden={!canPickFile && !replacing}
            className="flex flex-col gap-2"
          >
            {replacing ? (
              <FieldDescription id={replacementNoticeId}>
                El archivo actual se conservará hasta que se confirme la carga
                del nuevo.
              </FieldDescription>
            ) : null}
            {canPickFile ? (
              <DocumentFilePond
                key={pickerRevision}
                accept={accepted}
                label={label}
                labelId={labelId}
                descriptionId={pickerDescription}
                onFile={selectFile}
                onReady={setFilePondReady}
              />
            ) : null}
          </div>
        ) : null}
      </FieldContent>
      <FieldContent className="min-w-0 gap-2">
        <FieldDescription id={descriptionId}>
          {description ? `${description} ` : null}
          {formatNames(allowedFiles)} · máximo {formatBytes(maxBytes)}.
        </FieldDescription>
        <FieldError>{localError}</FieldError>
        <ApiErrorAlert
          error={mutation.error}
          title={
            replacing ? 'No se reemplazó el archivo' : `No se cargó ${label}`
          }
        />
      </FieldContent>
      {preview ? (
        <DocumentPreviewDialog
          source={preview}
          onClose={() => setPreview(null)}
        />
      ) : null}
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
