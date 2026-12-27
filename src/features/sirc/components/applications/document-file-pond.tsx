import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FolderOpenIcon } from 'lucide-react'

import { Button } from '#/components/ui/button'

type DocumentFilePondProps = {
  accept: string
  label: string
  labelId: string
  descriptionId: string
  onFile: (file: File) => void
  onReady: (ready: boolean) => void
}

export function DocumentFilePond({
  accept,
  label,
  labelId,
  descriptionId,
  onFile,
  onReady,
}: DocumentFilePondProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [picker, setPicker] = useState<
    HTMLElementTagNameMap['file-pond'] | null
  >(null)
  const receiveFile = useEffectEvent(onFile)

  useEffect(() => {
    const host = hostRef.current
    if (!host || !('customElements' in window)) return

    let disposed = false
    let detach: (() => void) | undefined

    void Promise.all([import('filepond'), import('filepond/locales/es-es.js')])
      .then(([{ defineFilePond }, { locale }]) => {
        if (disposed) return

        if (!customElements.get('file-pond')) defineFilePond({ locale })
        const pond = document.createElement('file-pond')
        if (!pond.shadowRoot) return

        pond.locale = {
          ...locale,
          descriptionBrowse: '',
          descriptionBrowseDrop: 'Arrastrar el archivo a este recuadro',
        }
        pond.accept = accept
        pond.maxFiles = 1
        pond.noAttribution = true
        pond.dataset.sircDocumentPicker = ''
        pond.setAttribute('aria-labelledby', labelId)
        pond.setAttribute('aria-describedby', descriptionId)

        let transferred = false

        function handleEntries() {
          if (transferred) return
          const entry = pond.currentEntries.at(0)
          if (!entry || !('file' in entry) || !entry.file) return
          transferred = true
          // The uploader owns the selection and disposes this picker on handoff.
          receiveFile(entry.file)
        }

        pond.addEventListener('entrieschange', handleEntries)
        detach = () => {
          pond.removeEventListener('entrieschange', handleEntries)
          pond.remove()
        }
        host.append(pond)
        setPicker(pond)
        onReady(true)
      })
      .catch(() => {
        if (disposed) return
        detach?.()
        setPicker(null)
        onReady(false)
      })

    return () => {
      disposed = true
      detach?.()
    }
  }, [accept, descriptionId, labelId, onReady])

  return (
    <div ref={hostRef}>
      {picker
        ? createPortal(
            <Button
              type="button"
              size="lg"
              className="min-h-11 max-w-full whitespace-normal"
              data-sirc-file-select=""
              aria-label={`Seleccionar archivo: ${label}`}
              aria-describedby={descriptionId}
              onClick={() => picker.browse()}
            >
              <FolderOpenIcon data-icon="inline-start" />
              Seleccionar archivo
            </Button>,
            picker,
          )
        : null}
    </div>
  )
}
