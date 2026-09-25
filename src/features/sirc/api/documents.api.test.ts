import { beforeEach, describe, expect, it, vi } from 'vitest'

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

describe('document upload API contract', () => {
  beforeEach(() => {
    apiRequestMock.mockReset()
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  it('initiates, uploads and confirms a member document', async () => {
    apiRequestMock
      .mockResolvedValueOnce({
        success: true,
        data: {
          document: pendingDocument,
          upload: {
            method: 'PUT',
            url: 'https://storage.example.test/signed-upload',
            headers: {
              'Content-Type': 'application/pdf',
              'x-amz-checksum-sha256': 'checksum',
            },
          },
          expires_in_minutes: 10,
          max_bytes: 15_728_640,
        },
      })
      .mockResolvedValueOnce({
        success: true,
        data: {
          document: {
            ...pendingDocument,
            status: 'ready',
            size_bytes: 7,
            confirmed_at: '2026-08-04T18:05:00.000000Z',
          },
        },
      })
    fetchMock.mockResolvedValue(new Response(null, { status: 200 }))
    const file = new File(['PDFDATA'], 'acta.pdf', {
      type: 'application/pdf',
    })

    const document = await uploadApplicationDocument({
      ownerType: 'member',
      ownerId: 73,
      type: 'birth_certificate',
      file,
    })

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
})
