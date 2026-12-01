import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { ComponentProps } from 'react'

import { ApplicationDocumentUploader } from './application-document-uploader'

vi.mock('#/env', () => ({
  env: {
    VITE_API_URL: 'http://127.0.0.1:8000',
    VITE_XSRF_COOKIE_NAME: 'XSRF-TOKEN',
  },
}))

type UploaderProps = ComponentProps<typeof ApplicationDocumentUploader>
type DocumentFormat = Pick<
  UploaderProps,
  'ownerType' | 'type' | 'label' | 'allowedFiles'
>
type Documents = UploaderProps['documents']

const pdf = { pdf: ['application/pdf'] }
const actFormat = {
  ownerType: 'member',
  type: 'birth_certificate',
  label: 'Acta de nacimiento',
  allowedFiles: pdf,
} satisfies DocumentFormat

const uploadedAct = {
  id: 10,
  type: 'birth_certificate',
  name: 'acta-confirmada.pdf',
  mime_type: 'application/pdf',
  status: 'ready',
  version: 1,
}

function renderUploader(
  documents: Documents,
  disabled = false,
  format: DocumentFormat = actFormat,
) {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <ApplicationDocumentUploader
        applicationId={1}
        ownerId={2}
        {...format}
        documents={documents}
        maxBytes={10 * 1024 * 1024}
        disabled={disabled}
      />
    </QueryClientProvider>,
  )
}

describe('birth certificate upload', () => {
  it('offers the first upload when there is no confirmed document', () => {
    const html = renderUploader([])

    expect(html).toContain('type="file"')
    expect(html).toMatch(
      /<button[^>]*aria-label="Seleccionar archivo: Acta de nacimiento"[^>]*>/,
    )
    expect(html).not.toContain('Reemplazar')
  })

  it('keeps the confirmed version in view and closes the picker by default', () => {
    const html = renderUploader([
      uploadedAct,
      {
        ...uploadedAct,
        id: 11,
        name: 'acta-aun-no-confirmada.pdf',
        status: 'pending',
        version: 2,
      },
    ])

    expect(html).toContain('acta-confirmada.pdf')
    expect(html).toContain('Ver documento')
    expect(html).toContain('Reemplazar')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toMatch(/id="[^"]+-picker" hidden=""/)
    expect(html).not.toContain('acta-aun-no-confirmada.pdf')
    expect(html).not.toContain('type="file"')
  })

  it('keeps the preview but omits replacement when editing is disabled', () => {
    const html = renderUploader([uploadedAct], true)

    expect(html).toContain('Ver documento')
    expect(html).not.toContain('Reemplazar')
  })
})

describe('FilePond across document formats', () => {
  const formats: Array<DocumentFormat & { mime: string }> = [
    {
      ownerType: 'member',
      type: 'ballot_photo',
      label: 'Fotografía',
      allowedFiles: { jpg: ['image/jpeg'] },
      mime: 'image/jpeg',
    },
    {
      ownerType: 'registration',
      type: 'other',
      label: 'Documentación complementaria',
      allowedFiles: pdf,
      mime: 'application/pdf',
    },
    {
      ownerType: 'application',
      type: 'signed_registration_request',
      label: 'Solicitud de registro',
      allowedFiles: pdf,
      mime: 'application/pdf',
    },
  ]

  it.each(formats)(
    'offers a single FilePond picker with a native fallback for $label',
    ({ mime, ...format }) => {
      const html = renderUploader([], false, format)

      expect(html).toMatch(/id="[^"]+-picker"/)
      expect(html).not.toMatch(/id="[^"]+-picker" hidden=""/)
      expect(html).toContain('type="file"')
      expect(html).toContain(
        `aria-label="Seleccionar archivo: ${format.label}"`,
      )
      expect(html).toContain(mime)
      expect(html).not.toContain('<file-pond')
    },
  )

  it.each(formats)(
    'keeps the picker closed after confirming $label',
    ({ mime, ...format }) => {
      const html = renderUploader(
        [{ ...uploadedAct, type: format.type, mime_type: mime }],
        false,
        format,
      )

      expect(html).toContain('Reemplazar')
      expect(html).toContain('aria-expanded="false"')
      expect(html).toMatch(/id="[^"]+-picker" hidden=""/)
      expect(html).not.toContain('type="file"')
    },
  )
})
