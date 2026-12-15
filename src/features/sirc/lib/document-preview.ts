import { getDocumentDownload } from '#/features/sirc/api/documents.api'

export type DocumentPreviewSource =
  | { kind: 'local'; file: File }
  | { kind: 'stored'; id: number; name: string; mimeType?: string }

type PreviewMimeType = 'application/pdf' | 'image/jpeg' | 'image/png'

export function previewMimeType(
  name: string,
  mimeType?: string,
): PreviewMimeType | undefined {
  const mime = mimeType?.split(';')[0]?.trim().toLowerCase()
  if (
    mime === 'application/pdf' ||
    mime === 'image/jpeg' ||
    mime === 'image/png'
  )
    return mime
  if (mime && mime !== 'application/octet-stream') return undefined
  if (/\.pdf$/i.test(name)) return 'application/pdf'
  if (/\.jpe?g$/i.test(name)) return 'image/jpeg'
  if (/\.png$/i.test(name)) return 'image/png'
  return undefined
}

export function isPdfDocument(name: string, mimeType?: string): boolean {
  return mimeType === 'application/pdf' || /\.pdf$/i.test(name)
}

export async function loadPreviewFile(
  source: DocumentPreviewSource,
  signal: AbortSignal,
): Promise<File> {
  const name = source.kind === 'local' ? source.file.name : source.name
  const mime = previewMimeType(
    name,
    source.kind === 'local' ? source.file.type : source.mimeType,
  )
  if (!mime) throw new Error('El formato no admite vista previa.')

  let data: Blob
  if (source.kind === 'local') {
    data = source.file
  } else {
    const url = await getDocumentDownload(source.id)
    signal.throwIfAborted()
    const response = await fetch(url, {
      signal,
      cache: 'no-store',
      credentials: 'omit',
    })
    if (!response.ok)
      throw new Error(
        'No se pudo cargar el documento. Se puede volver a abrir la vista previa.',
      )
    data = await response.blob()
  }

  if (mime === 'application/pdf') {
    const signature = await data.slice(0, 1024).text()
    if (!signature.includes('%PDF-'))
      throw new Error('El archivo no contiene un PDF válido.')
  } else {
    const signature = new Uint8Array(await data.slice(0, 8).arrayBuffer())
    const expected =
      mime === 'image/png' ? [137, 80, 78, 71, 13, 10, 26, 10] : [255, 216, 255]
    if (!expected.every((byte, index) => signature[index] === byte))
      throw new Error('El archivo no contiene una imagen válida.')
  }
  signal.throwIfAborted()
  return source.kind === 'local' && source.file.type === mime
    ? source.file
    : new File([data], name, { type: mime })
}
