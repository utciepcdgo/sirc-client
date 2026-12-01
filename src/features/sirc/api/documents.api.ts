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
  onProgress?: (progress: DocumentUploadProgress) => void
}

export type DocumentUploadProgress =
  { phase: 'uploading'; percentage: number } | { phase: 'confirming' }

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
  onProgress,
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

  const { method, url } = initiated.upload
  const uploaded = onProgress
    ? await sendWithProgress(url, method, headers, file, onProgress)
    : (await fetch(url, { method, headers, body: file })).ok

  if (!uploaded) {
    throw new Error(
      onProgress
        ? 'No se pudo subir el archivo. Revisa la conexión y vuelve a intentar la carga.'
        : 'El almacenamiento no aceptó el archivo. Verifica tu conexión e intenta nuevamente.',
    )
  }

  onProgress?.({ phase: 'confirming' })
  const confirmed = await apiRequest<unknown>(
    `/api/sirc/documents/${initiated.document.id}/confirm`,
    { method: 'POST' },
  )

  return documentConfirmationResponseSchema.parse(confirmed).data.document
}

function sendWithProgress(
  url: string,
  method: 'PUT',
  headers: Headers,
  file: File,
  onProgress: (progress: DocumentUploadProgress) => void,
): Promise<boolean> {
  return new Promise((resolve) => {
    const request = new XMLHttpRequest()
    request.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress({
          phase: 'uploading',
          percentage: Math.floor((event.loaded / event.total) * 100),
        })
      }
    })
    request.addEventListener('load', () =>
      resolve(request.status >= 200 && request.status < 300),
    )
    for (const event of ['error', 'abort', 'timeout']) {
      request.addEventListener(event, () => resolve(false))
    }
    request.open(method, url)
    headers.forEach((value, name) => request.setRequestHeader(name, value))
    request.send(file)
  })
}

async function sha256Hex(file: File): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}
