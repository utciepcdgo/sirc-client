import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { uploadApplicationDocument } from '#/features/sirc/api/documents.api'

const { apiRequestMock, fetchMock } = vi.hoisted(() => ({
  apiRequestMock: vi.fn(),
  fetchMock: vi.fn(),
}))

vi.mock('#/features/sirc/api/client', () => ({
  apiRequest: apiRequestMock,
}))

const pendingDocument = {
  id: 91,
  type: 'birth_certificate',
  name: 'acta.pdf',
  mime_type: 'application/pdf',
  status: 'pending',
  scan_status: 'pending',
  verification_status: 'pending',
  version: 1,
  confirmed_at: null,
}

const uploadUrl = 'https://storage.example.test/signed-upload'
const uploadInitiated = {
  success: true,
  data: {
    document: pendingDocument,
    upload: {
      method: 'PUT',
      url: uploadUrl,
      headers: {
        'Content-Type': 'application/pdf',
        'x-amz-checksum-sha256': 'checksum',
        Host: ['storage.example.test'],
      },
    },
    expires_in_minutes: 10,
    max_bytes: 15_728_640,
  },
}
const uploadConfirmed = {
  success: true,
  data: {
    document: {
      ...pendingDocument,
      status: 'ready',
      size_bytes: 7,
      confirmed_at: '2026-08-04T18:05:00.000000Z',
    },
  },
}
const file = new File(['PDFDATA'], 'acta.pdf', { type: 'application/pdf' })
const documentInput = {
  ownerType: 'member',
  ownerId: 73,
  type: 'birth_certificate',
  file,
} as const

function mockTransfer(result: { status: number; event: 'load' | 'error' }) {
  const open = vi.fn()
  const setRequestHeader = vi.fn()
  const send = vi.fn()

  class Transfer extends EventTarget {
    status = result.status
    upload = new EventTarget()
    open = open
    setRequestHeader = setRequestHeader
    send = (body: File) => {
      send(body)
      const progress = Object.assign(new Event('progress'), {
        lengthComputable: true,
        loaded: 5,
        total: 7,
      })
      this.upload.dispatchEvent(progress)
      this.dispatchEvent(new Event(result.event))
    }
  }

  vi.stubGlobal('XMLHttpRequest', Transfer)
  return { open, setRequestHeader, send }
}

describe('document upload API contract', () => {
  beforeEach(() => {
    apiRequestMock.mockReset()
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => vi.unstubAllGlobals())

  it('initiates, uploads and confirms a member document', async () => {
    apiRequestMock
      .mockResolvedValueOnce(uploadInitiated)
      .mockResolvedValueOnce(uploadConfirmed)
    fetchMock.mockResolvedValue(new Response(null, { status: 200 }))

    const document = await uploadApplicationDocument(documentInput)

    expect(document.status).toBe('ready')
    expect(apiRequestMock).toHaveBeenNthCalledWith(
      1,
      '/api/sirc/documents/uploads/initiate',
      {
        method: 'POST',
        body: expect.objectContaining({
          owner_type: 'member',
          owner_id: 73,
          type: 'birth_certificate',
          name: 'acta.pdf',
          mime_type: 'application/pdf',
          size_bytes: 7,
          sha256: expect.stringMatching(/^[a-f0-9]{64}$/),
        }),
      },
    )
    expect(fetchMock).toHaveBeenCalledWith(
      'https://storage.example.test/signed-upload',
      expect.objectContaining({ method: 'PUT', body: file }),
    )
    expect(apiRequestMock).toHaveBeenNthCalledWith(
      2,
      '/api/sirc/documents/91/confirm',
      { method: 'POST' },
    )
  })

  it('reports actual upload progress and then confirms through the API', async () => {
    apiRequestMock
      .mockResolvedValueOnce(uploadInitiated)
      .mockImplementationOnce(() => {
        expect(onProgress).toHaveBeenLastCalledWith({ phase: 'confirming' })
        return Promise.resolve(uploadConfirmed)
      })
    const { open, setRequestHeader, send } = mockTransfer({
      status: 200,
      event: 'load',
    })
    const onProgress = vi.fn()

    await expect(
      uploadApplicationDocument({ ...documentInput, onProgress }),
    ).resolves.toMatchObject({ id: 91, status: 'ready' })

    expect(open).toHaveBeenCalledWith('PUT', uploadUrl)
    expect(send).toHaveBeenCalledWith(file)
    expect(setRequestHeader.mock.calls).toEqual([
      ['content-type', 'application/pdf'],
      ['x-amz-checksum-sha256', 'checksum'],
    ])
    expect(onProgress).toHaveBeenNthCalledWith(1, {
      phase: 'uploading',
      percentage: 71,
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each([
    { status: 403, event: 'load' },
    { status: 0, event: 'error' },
  ] as const)(
    'does not confirm a failed transfer ($status, $event)',
    async (result) => {
      apiRequestMock.mockResolvedValueOnce(uploadInitiated)
      mockTransfer(result)
      const onProgress = vi.fn()

      await expect(
        uploadApplicationDocument({ ...documentInput, onProgress }),
      ).rejects.toThrow('No se pudo subir el archivo.')
      expect(apiRequestMock).toHaveBeenCalledTimes(1)
      expect(onProgress).not.toHaveBeenCalledWith({ phase: 'confirming' })
    },
  )

  it('does not report success if the API cannot confirm the upload', async () => {
    apiRequestMock
      .mockResolvedValueOnce(uploadInitiated)
      .mockRejectedValueOnce(new Error('No se pudo confirmar el documento.'))
    mockTransfer({ status: 200, event: 'load' })

    await expect(
      uploadApplicationDocument({ ...documentInput, onProgress: vi.fn() }),
    ).rejects.toThrow('No se pudo confirmar el documento.')
  })
})
