import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  getRegistrationDossier,
  respondToRequirement,
} from '#/features/sirc/api/dossiers.api'

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }))

vi.mock('#/features/sirc/api/client', () => ({ apiRequest: apiRequestMock }))

const dossierFixture = {
  registration: {
    id: 81,
    status: 'correction_required',
    registration_type: 'ordinary',
    alliance_id: null,
    sponsoring_party_id: 3,
    claimed_affirmative_action_category_id: null,
    resolution_number: null,
    resolved_at: null,
  },
  capabilities: {
    can_view_internal_review: false,
    can_respond_to_requirements: true,
  },
  application: {
    id: 41,
    folio: 'SIRC-2027-000041',
    status: 'requirements_pending',
    electoral_process_id: 7,
    political_party_id: 3,
    alliance_id: null,
    independent_applicant_id: null,
    submitted_at: '2027-03-18T15:00:00-06:00',
    payload_hash: 'a'.repeat(64),
  },
  registration_subject: { type: 'political_party', name: 'Partido de Prueba' },
  political_party: { id: 3, name: 'Partido de Prueba', acronym: 'PP' },
  alliance: null,
  election: {
    id: 12,
    code: 'DIP-LOC',
    type: 'legislative',
    name: 'Diputaciones locales',
    registration_modality: 'legislative_district_formula',
    office_type: 'local_deputy',
    election_principle: 'majority_relative',
    scope_type: 'district',
    electoral_district_id: 4,
    municipality_id: null,
    list_position: null,
  },
  territory: {
    district: {
      id: 4,
      number: 1,
      roman_numeral: 'I',
      name: 'Distrito I',
      head_name: 'Durango',
    },
    municipality: null,
  },
  members: [],
  application_documents: [],
  registration_documents: [],
  requirements: [],
  timeline: [],
}

describe('dossiers api', () => {
  beforeEach(() => apiRequestMock.mockReset())

  it('reads the candidacy dossier', async () => {
    apiRequestMock.mockResolvedValueOnce({
      success: true,
      data: { dossier: dossierFixture },
    })

    const dossier = await getRegistrationDossier(81)

    expect(apiRequestMock).toHaveBeenCalledWith(
      '/api/sirc/registrations/81/dossier',
      { signal: undefined },
    )
    expect(dossier.territory.district?.head_name).toBe('Durango')
    expect(dossier.capabilities.can_view_internal_review).toBe(false)
  })

  it('presents a requirement response with an idempotency key', async () => {
    apiRequestMock.mockResolvedValueOnce({
      success: true,
      data: {
        response: {
          id: 9,
          version: 1,
          response: 'Se presenta la aclaración solicitada por el IEPC.',
          status: 'submitted',
          submitted_at: '2027-03-19T10:00:00-06:00',
          submitted_by_name: null,
          reviewed_at: null,
          reviewed_by_name: null,
          review_notes: null,
          documents: [],
        },
      },
    })

    const response = await respondToRequirement({
      requirementId: 5,
      response: '  Se presenta la aclaración solicitada por el IEPC.  ',
      documentIds: [8, 3, 8],
    })

    expect(apiRequestMock).toHaveBeenCalledWith(
      '/api/sirc/requirements/5/responses',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Idempotency-Key': expect.any(String) },
        body: {
          response: 'Se presenta la aclaración solicitada por el IEPC.',
          document_ids: [3, 8],
        },
      }),
    )
    expect(response.status).toBe('submitted')
  })
})
