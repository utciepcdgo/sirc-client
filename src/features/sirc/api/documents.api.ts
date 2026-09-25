import { apiRequest } from '#/features/sirc/api/client'
import {
  documentConfirmationResponseSchema,
  documentDownloadResponseSchema,
  documentOwnerTypeSchema,
  documentUploadResponseSchema,
} from '#/features/sirc/schemas/document.schemas'
import type { z } from 'zod'

type DocumentOwnerType = z.infer<typeof documentOwnerTypeSchema>

export type UploadApplicationDocumentInput = {
  ownerType: DocumentOwnerType
  ownerId: number
  type: string
  file: File
}

export async function getDocumentDownload(documentId: number): Promise<string> {
  const response = await apiRequest<unknown>(
    `/api/sirc/documents/${documentId}/download`,
  )

  return documentDownloadResponseSchema.parse(response).data.url
}

export async function uploadApplicationDocument({
  ownerType,
  ownerId,
  type,
  file,
}: UploadApplicationDocumentInput) {
  const sha256 = await sha256Hex(file)
  const initiated = documentUploadResponseSchema.parse(
    await apiRequest<unknown>('/api/sirc/documents/uploads/initiate', {
      method: 'POST',
      body: {
        owner_type: documentOwnerTypeSchema.parse(ownerType),
        owner_id: ownerId,
        type,
        name: file.name,
        mime_type: file.type,
        size_bytes: file.size,
        sha256,
      },
    }),
  ).data

  const headers = new Headers(initiated.upload.headers)
  if (!headers.has('Content-Type')) headers.set('Content-Type', file.type)

  const uploadResponse = await fetch(initiated.upload.url, {
    method: initiated.upload.method,
    headers,
    body: file,
  })
  if (!uploadResponse.ok) {
    throw new Error(
      'El almacenamiento no aceptó el archivo. Verifica tu conexión e intenta nuevamente.',
    )
  }

  const confirmed = await apiRequest<unknown>(
    `/api/sirc/documents/${initiated.document.id}/confirm`,
    { method: 'POST' },
  )

  return documentConfirmationResponseSchema.parse(confirmed).data.document
}

async function sha256Hex(file: File): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}
