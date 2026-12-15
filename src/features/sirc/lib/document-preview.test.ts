import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  isPdfDocument,
  loadPreviewFile,
  previewMimeType,
} from './document-preview'

const { download } = vi.hoisted(() => ({ download: vi.fn() }))
vi.mock('#/features/sirc/api/documents.api', () => ({
  getDocumentDownload: download,
}))

describe('document preview sources', () => {
  beforeEach(() => {
    download.mockReset()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('opens the local file without requesting or uploading anything', async () => {
    const file = new File(['%PDF-1.7\nlocal'], 'acta.pdf', {
      type: 'application/pdf',
    })
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    expect(
      await loadPreviewFile(
        { kind: 'local', file },
        new AbortController().signal,
      ),
    ).toBe(file)
    expect(download).not.toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('gets a fresh authorized URL and reads the stored PDF without cookies or caching', async () => {
    download.mockResolvedValue('https://storage.example.test/signed')
    const fetchMock = vi
      .fn()
      .mockImplementation(async () => new Response('%PDF-1.7\nstored'))
    vi.stubGlobal('fetch', fetchMock)
    const signal = new AbortController().signal
    const source = { kind: 'stored', id: 7, name: 'acta.pdf' } as const
    const file = await loadPreviewFile(source, signal)
    expect(file.name).toBe('acta.pdf')
    expect(download).toHaveBeenCalledWith(7)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://storage.example.test/signed',
      { signal, cache: 'no-store', credentials: 'omit' },
    )
    await loadPreviewFile(source, signal)
    expect(download).toHaveBeenCalledTimes(2)
  })

  it('rejects an error page disguised as a PDF', async () => {
    await expect(
      loadPreviewFile(
        {
          kind: 'local',
          file: new File(['<Error>AccessDenied</Error>'], 'archivo.pdf'),
        },
        new AbortController().signal,
      ),
    ).rejects.toThrow('PDF válido')
  })

  it('reports denied downloads without trying to display an error response', async () => {
    download.mockResolvedValue('https://storage.example.test/signed')
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 403 })),
    )
    await expect(
      loadPreviewFile(
        { kind: 'stored', id: 7, name: 'acta.pdf' },
        new AbortController().signal,
      ),
    ).rejects.toThrow('No se pudo cargar el documento.')
  })

  it('stops before fetching if the dialog was closed while authorization was pending', async () => {
    const controller = new AbortController()
    controller.abort()
    download.mockResolvedValue('https://storage.example.test/signed')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    await expect(
      loadPreviewFile(
        { kind: 'stored', id: 7, name: 'acta.pdf' },
        controller.signal,
      ),
    ).rejects.toThrow()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('recognizes PDFs without enabling previews for office documents', () => {
    expect(isPdfDocument('ACTA.PDF')).toBe(true)
    expect(isPdfDocument('documento', 'application/pdf')).toBe(true)
    expect(isPdfDocument('constancia.docx')).toBe(false)
  })

  it.each([
    ['foto.jpg', 'image/jpeg', [255, 216, 255, 224]],
    ['emblema.png', 'image/png', [137, 80, 78, 71, 13, 10, 26, 10]],
  ])(
    'opens a stored %s with the verified image type',
    async (name, mimeType, bytes) => {
      download.mockResolvedValue('https://storage.example.test/signed')
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue(
          new Response(new Uint8Array(bytes), {
            headers: { 'Content-Type': 'application/octet-stream' },
          }),
        ),
      )
      const file = await loadPreviewFile(
        { kind: 'stored', id: 7, name, mimeType },
        new AbortController().signal,
      )
      expect(file.name).toBe(name)
      expect(file.type).toBe(mimeType)
    },
  )

  it('does not render HTML or SVG masquerading as an image', async () => {
    expect(previewMimeType('emblema.png', 'image/svg+xml')).toBeUndefined()
    expect(previewMimeType('informe.xlsx')).toBeUndefined()
    await expect(
      loadPreviewFile(
        {
          kind: 'local',
          file: new File(['<svg></svg>'], 'emblema.png', { type: 'image/png' }),
        },
        new AbortController().signal,
      ),
    ).rejects.toThrow('imagen válida')
  })
})
