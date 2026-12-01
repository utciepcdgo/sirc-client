import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { uploadApplicationDocument } from './documents.api'
import { documentUploadResponseSchema } from '#/features/sirc/schemas/document.schemas'

const { request } = vi.hoisted(() => ({ request: vi.fn() }))
vi.mock('#/features/sirc/api/client', () => ({ apiRequest: request }))

const document = {
  id: 8,
  type: 'statutory_selection_certificate',
  name: 'constancia.pdf',
  size_bytes: null,
  status: 'pending',
  scan_status: 'pending',
  verification_status: 'pending',
}
function initiation(headers: Record<string, string | string[]>) {
  return {
    success: true,
    data: {
      document,
      upload: {
        method: 'PUT',
        url: 'https://storage.example.test/signed-upload',
        headers,
      },
      expires_in_minutes: 15,
      max_bytes: 15728640,
    },
  }
}

describe('document upload contract', () => {
  beforeEach(() => {
    request.mockReset()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('accepts unknown size while pending and normalizes SDK header arrays', () => {
    const parsed = documentUploadResponseSchema.parse(
      initiation({
        Host: ['storage.example.test'],
        'x-amz-checksum-sha256': ['checksum'],
        'Content-Type': 'application/pdf',
      }),
    )
    expect(parsed.data.document.size_bytes).toBeNull()
    expect(parsed.data.upload.headers).toEqual({
      'x-amz-checksum-sha256': 'checksum',
      'Content-Type': 'application/pdf',
    })
  })

  it('keeps string headers compatible and excludes Host regardless of case', () => {
    expect(
      documentUploadResponseSchema.parse(
        initiation({
          host: 'storage.example.test',
          'Content-Type': 'application/pdf',
        }),
      ).data.upload.headers,
    ).toEqual({ 'Content-Type': 'application/pdf' })
  })

  it('uploads with the signed checksum and confirms before returning the document', async () => {
    const file = new File(['abc'], 'constancia.pdf', {
      type: 'application/pdf',
    })
    request
      .mockResolvedValueOnce(
        initiation({
          Host: ['storage.example.test'],
          'x-amz-checksum-sha256': ['checksum'],
        }),
      )
      .mockResolvedValueOnce({
        success: true,
        data: { document: { ...document, size_bytes: 3, status: 'ready' } },
      })
    const upload = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 200 }))
    vi.stubGlobal('fetch', upload)
    const result = await uploadApplicationDocument({
      ownerType: 'registration',
      ownerId: 4,
      type: document.type,
      file,
    })
    expect(result.status).toBe('ready')
    expect(result.size_bytes).toBe(3)
    expect(upload).toHaveBeenCalledOnce()
    const [url, options] = upload.mock.calls[0]
    expect(url).toBe('https://storage.example.test/signed-upload')
    expect(options.headers.get('Host')).toBeNull()
    expect(options.headers.get('x-amz-checksum-sha256')).toBe('checksum')
    expect(options.headers.get('Content-Type')).toBe('application/pdf')
    expect(options.body).toBe(file)
    expect(request).toHaveBeenLastCalledWith('/api/sirc/documents/8/confirm', {
      method: 'POST',
    })
  })

  it('does not confirm a rejected upload', async () => {
    request.mockResolvedValueOnce(initiation({}))
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 403 })),
    )
    await expect(
      uploadApplicationDocument({
        ownerType: 'registration',
        ownerId: 4,
        type: document.type,
        file: new File(['abc'], 'constancia.pdf', { type: 'application/pdf' }),
      }),
    ).rejects.toThrow('El almacenamiento no aceptó el archivo.')
    expect(request).toHaveBeenCalledOnce()
  })
})
