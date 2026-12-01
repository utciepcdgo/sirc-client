import { lazy, Suspense, useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '#/components/ui/dialog'
import { Spinner } from '#/components/ui/spinner'
import { ApiErrorAlert } from './api-error-alert'
import { loadPreviewFile } from '#/features/sirc/lib/document-preview'
import type { DocumentPreviewSource } from '#/features/sirc/lib/document-preview'

const PDFViewer = lazy(() =>
  import('@embedpdf/viewer-react').then((module) => ({
    default: module.PDFViewer,
  })),
)

export function DocumentPreviewDialog({
  source,
  onClose,
  title,
  contextLabel,
  returnFocus,
}: {
  source: DocumentPreviewSource
  onClose: () => void
  title?: string
  contextLabel?: string
  returnFocus?: React.RefObject<HTMLButtonElement | null>
}) {
  const { resolvedTheme } = useTheme()
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setFile(null)
    setError(null)
    void loadPreviewFile(source, controller.signal)
      .then((loaded) => {
        if (!controller.signal.aborted) setFile(loaded)
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(reason)
      })
    return () => controller.abort()
  }, [source, attempt])
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        finalFocus={returnFocus}
        className="flex h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-[calc(100vw-4rem)]"
      >
        <DialogHeader className="shrink-0 px-5 py-4 pr-14">
          <DialogTitle>{title ?? 'Vista previa del documento'}</DialogTitle>
          <DialogDescription className="break-words">
            {contextLabel ? `${contextLabel} · ` : ''}
            {source.kind === 'local' ? source.file.name : source.name}
            {source.kind === 'local' ? ' · Sin cargar' : ''}
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col border-t">
          {error ? (
            <div className="flex flex-col items-start gap-4 p-5">
              <ApiErrorAlert
                error={error}
                title="No se pudo abrir el documento"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => setAttempt((value) => value + 1)}
              >
                Reintentar
              </Button>
            </div>
          ) : file?.type === 'application/pdf' ? (
            <Suspense fallback={<PreviewLoading />}>
              <PDFViewer
                src={file}
                readOnly
                locale="es"
                theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
                warnBeforeLeaving={false}
                style={{ flex: 1, minHeight: 0 }}
              />
            </Suspense>
          ) : file ? (
            <ImagePreview file={file} />
          ) : (
            <PreviewLoading />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ImagePreview({ file }: { file: File }) {
  const [url, setUrl] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])

  if (failed)
    return <ApiErrorAlert error={new Error('No se pudo mostrar la imagen.')} />
  if (!url) return <PreviewLoading />

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center p-4">
      <img
        src={url}
        alt={file.name}
        className="max-h-full max-w-full object-contain"
        onError={() => setFailed(true)}
      />
    </div>
  )
}

function PreviewLoading() {
  return (
    <div
      className="flex flex-1 items-center justify-center gap-2"
      role="status"
    >
      <Spinner />
      Abriendo documento…
    </div>
  )
}
