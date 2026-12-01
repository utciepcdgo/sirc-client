import { describe, expect, it } from 'vitest'

import { documentTypeLabel, groupReceivedDocuments } from './dossier-documents'

function document(id: number, name: string, status = 'ready') {
  return {
    id,
    name,
    status,
    type: 'birth_certificate',
    mime_type: 'application/pdf',
    size_bytes: 100,
    sha256: null,
    scan_status: 'clean',
    verification_status: 'pending',
    verification_notes: null,
  }
}

describe('documentación recibida', () => {
  it('usa las etiquetas del catálogo y traduce los tipos de expedientes anteriores', () => {
    expect(
      documentTypeLabel({
        type: 'residence_evidence',
        label: 'Constancia de residencia efectiva',
      }),
    ).toBe('Constancia de residencia efectiva')
    expect(documentTypeLabel({ type: 'pre_campaign_expense_report' })).toBe(
      'Acreditación de gastos de precampaña',
    )
    expect(
      documentTypeLabel({ type: 'independent_fiscalization_consent_form_9' }),
    ).toBe('Conformidad para fiscalización bancaria (Formato 9)')
  })

  it('no muestra el código cuando falta una etiqueta para un tipo nuevo', () => {
    expect(
      documentTypeLabel({
        type: 'new_document_type',
        label: 'new_document_type',
      }),
    ).toBe('Documento adjunto')
  })

  it('distingue archivos con el mismo nombre y separa los anexos compartidos', () => {
    const primary = document(1, 'acta.pdf')
    const substitute = document(2, 'acta.pdf')
    const groups = groupReceivedDocuments({
      members: [
        {
          id: 10,
          role: 'primary',
          person: { full_name: 'Nombre presentado' },
          documents: [primary],
        },
        {
          id: 11,
          role: 'substitute',
          person: { full_name: 'Nombre suplente' },
          documents: [substitute],
        },
      ],
      registration_documents: [document(3, 'seleccion.pdf')],
      application_documents: [document(4, 'solicitud.pdf'), primary],
    })

    expect(
      groups.map(({ label, documents }) => [
        label,
        documents.map(({ id }) => id),
      ]),
    ).toEqual([
      ['Propietario: Nombre presentado', [1]],
      ['Suplente: Nombre suplente', [2]],
      ['Documentos de la fórmula', [3]],
      ['Anexos de la solicitud', [4]],
    ])
  })

  it('identifica al integrante con el nombre presentado y omite grupos sin archivos vigentes', () => {
    const groups = groupReceivedDocuments({
      members: [
        {
          id: 10,
          role: 'primary',
          person: { full_name: 'Nombre actual' },
          documents: [
            document(1, 'acta.pdf'),
            document(2, 'pendiente.pdf', 'pending'),
          ],
        },
      ],
      submitted_snapshot: {
        members: [{ id: 10, person: { full_name: 'Nombre presentado' } }],
      },
      registration_documents: [],
      application_documents: [],
    })

    expect(groups).toEqual([
      {
        id: 'member-10',
        label: 'Propietario: Nombre presentado',
        documents: [document(1, 'acta.pdf')],
      },
    ])
  })
})
