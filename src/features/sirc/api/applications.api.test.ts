import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  createApplication,
  getElectoralContests,
  getApplicationDraft,
  getApplicationCompliance,
  getApplicationDocumentRequirements,
  generateApplicationReceipt,
  getApplicationReceipt,
  getApplicationReceiptDownload,
  getApplicationFormSchema,
  getCandidateIdentitySuggestion,
  getCountries,
  getDraftVersionConflict,
  prevalidateApplication,
  searchApplications,
  submitApplication,
  updateCandidateIdentity,
  updateApplicationDraft,
} from '#/features/sirc/api/applications.api'
import { ApiError } from '#/features/sirc/api/client'
import { applicationDraftUpdateSchema } from '#/features/sirc/schemas/application-editor.schemas'

const { apiRequestMock } = vi.hoisted(() => ({
  apiRequestMock: vi.fn(),
}))

vi.mock('#/features/sirc/api/client', () => {
  class MockApiError extends Error {
    readonly status: number
    readonly code: string | null
    readonly context: Record<string, unknown>
    readonly validationErrors: Record<string, Array<string>>
    readonly traceId: string | null

    constructor(
      message: string,
      options: {
        status: number
        code?: string | null
        context?: Record<string, unknown>
      },
    ) {
      super(message)
      this.name = 'ApiError'
      this.status = options.status
      this.code = options.code ?? null
      this.context = options.context ?? {}
      this.validationErrors = {}
      this.traceId = null
    }
  }

  return { ApiError: MockApiError, apiRequest: apiRequestMock }
})

const applicationDraftFixture = {
  id: 41,
  electoral_process_id: 7,
  political_party_id: 3,
  alliance_id: null,
  independent_applicant_id: null,
  folio: null,
  channel: 'online',
  status: 'draft',
  lock_version: 2,
  created_by_user_id: 10,
  submitted_by_user_id: null,
  submitted_at: null,
  payload_hash: null,
  created_at: '2026-08-03T12:00:00.000000Z',
  updated_at: '2026-08-03T12:01:00.000000Z',
  registrations: [],
  documents: [],
}

const formSchemaFixture = {
  schema_version: '2026-2027.phase-5.v1',
  process: { id: 7, code: 'PEL-2026-2027', rules_version: 'draft-1' },
  context: {
    election_id: 12,
    election_type: 'legislative',
    registration_modality: 'legislative_district_formula',
    office_type: 'local_deputy',
    scope_type: 'district',
    election_principle: 'majority_relative',
    member_role: 'primary',
    district_id: 4,
    municipality_id: null,
  },
  sections: [{ id: 'identity', order: 1 }],
  fields: [
    {
      name: 'given_names',
      section: 'identity',
      type: 'text',
      required: true,
      max_length: 200,
    },
  ],
  affirmative_action_categories: [],
  required_affirmative_action_category_id: null,
  genders: [],
  documents: {
    required: ['birth_certificate'],
    allowed_types: ['birth_certificate'],
    allowed_files: { pdf: ['application/pdf'] },
    max_bytes: 15_728_640,
  },
}

describe('application editor API contract', () => {
  beforeEach(() => {
    apiRequestMock.mockReset()
  })

  it('creates an online application without exposing the channel', async () => {
    apiRequestMock.mockResolvedValue({
      success: true,
      data: { application: applicationDraftFixture },
    })

    await createApplication({
      electoral_process_id: 7,
      political_party_id: 3,
    })

    expect(apiRequestMock).toHaveBeenCalledWith('/api/sirc/applications', {
      method: 'POST',
      body: {
        electoral_process_id: 7,
        political_party_id: 3,
      },
    })
  })

  it('keeps the application progress counters returned by the list', async () => {
    apiRequestMock.mockResolvedValue({
      current_page: 1,
      last_page: 1,
      per_page: 25,
      total: 1,
      data: [
        {
          ...applicationDraftFixture,
          registrations_count: 4,
          members_count: 7,
        },
      ],
    })

    const result = await searchApplications()

    expect(result.data[0]).toMatchObject({
      registrations_count: 4,
      members_count: 7,
    })
  })

  it.each([false, true])(
    'reads compliance with the persona joven pilot enabled: %s',
    async (enabled) => {
      const presented = {
        required: 1,
        identified: 0,
        with_verified_birth_certificates: 0,
        pending: 0,
        status: 'observation',
        attention: 'priority',
      }
      const youngPersonReview = {
        reference: 'Art. 54, numerales 1 y 2',
        scope: 'political_party',
        lock_version: 2,
        formulas: [],
        presented,
        current_draft: {
          ...presented,
          identified: 1,
          status: 'pending_documentary_review',
          attention: null,
        },
      }
      apiRequestMock.mockResolvedValue({
        success: true,
        data: {
          application_id: 41,
          summary: {
            ...(enabled ? { young_person_review: youngPersonReview } : {}),
            capture: {
              expected_people: 2,
              captured_people: 1,
              by_sex: { female: 1, male: 0, non_binary: 0, pending: 1 },
            },
            parity: [
              {
                political_party_id: 3,
                political_party_name: 'Partido de prueba',
                election_type: 'legislative',
                total_primary_candidates: 1,
                female_primary_candidates: 1,
                minimum_female_candidates: 1,
                status: 'in_progress',
                message: 'La comparación todavía es preliminar.',
              },
            ],
            affirmative_actions: [],
            indigenous_requirement: {
              registered_designated_districts: 0,
              declared_formulas: 0,
              complete_formulas: 0,
              missing_formulas: 0,
              status: 'not_applicable',
              message: 'Esta solicitud no contiene distritos designados.',
            },
          },
        },
      })

      const summary = await getApplicationCompliance(41)

      expect(apiRequestMock).toHaveBeenCalledWith(
        '/api/sirc/applications/41/compliance',
        { signal: undefined },
      )
      expect(summary.capture.by_sex.female).toBe(1)
      expect(summary.parity[0]?.status).toBe('in_progress')
      expect(summary.young_person_review).toEqual(
        enabled ? youngPersonReview : undefined,
      )
    },
  )

  it('reads contextual document requirements for the application', async () => {
    apiRequestMock.mockResolvedValueOnce({
      success: true,
      data: {
        schema_version: '2026-2027.documents.v2',
        application_id: 41,
        application: [
          {
            type: 'signed_registration_request',
            label: 'Solicitud de registro (Formato 1)',
            description: null,
            owner_type: 'application',
            owner_id: 41,
            required: true,
            requirement: 'required',
            allowed_files: { pdf: ['application/pdf'] },
            max_bytes: 15_728_640,
          },
        ],
        registrations: [],
      },
    })

    const requirements = await getApplicationDocumentRequirements(41)

    expect(apiRequestMock).toHaveBeenCalledWith(
      '/api/sirc/applications/41/document-requirements',
      { signal: undefined },
    )
    expect(requirements.application[0]?.owner_type).toBe('application')
  })

  it('normalizes the contextual form-schema request', async () => {
    apiRequestMock.mockResolvedValue({
      success: true,
      data: formSchemaFixture,
    })

    const result = await getApplicationFormSchema({
      processId: 7,
      electionId: 12,
      registrationModality: 'legislative_district_formula',
      officeType: 'local_deputy',
      electoralDistrictId: 4,
      municipalityId: null,
      memberRole: 'primary',
    })

    expect(result.schema_version).toBe('2026-2027.phase-5.v1')
    expect(apiRequestMock).toHaveBeenCalledWith(
      '/api/sirc/processes/7/form-schema?election_id=12&registration_modality=legislative_district_formula&office_type=local_deputy&member_role=primary&electoral_district_id=4',
      { signal: undefined },
    )
  })

  it('sends the convenio and positional siglado when requesting a delegated form', async () => {
    apiRequestMock.mockResolvedValue({ success: true, data: formSchemaFixture })
    await getApplicationFormSchema({
      processId: 7,
      electionId: 12,
      registrationModality: 'municipal_slate',
      officeType: 'municipal_councilor',
      municipalityId: 4,
      listPosition: 3,
      allianceId: 9,
      memberRole: 'substitute',
    })
    expect(apiRequestMock).toHaveBeenCalledWith(
      '/api/sirc/processes/7/form-schema?election_id=12&registration_modality=municipal_slate&office_type=municipal_councilor&member_role=substitute&municipality_id=4&alliance_id=9&list_position=3',
      { signal: undefined },
    )
  })

  it('validates and sends an aggregate draft patch', async () => {
    apiRequestMock.mockResolvedValue({
      success: true,
      data: { application: applicationDraftFixture },
    })
    const payload = {
      lock_version: 1,
      registrations: [
        {
          election_id: 12,
          registration_modality: 'legislative_district_formula' as const,
          office_type: 'local_deputy' as const,
          electoral_district_id: 4,
          members: [
            {
              person: {
                given_names: 'MARÍA',
                paternal_surname: 'EJEMPLO',
                maternal_surname: 'LÓPEZ',
                birth_date: '1990-01-01',
                birth_country_id: 1,
                birth_state_name: 'DURANGO',
                birth_municipality_name: 'DURANGO',
                parity_gender: 'female' as const,
                curp: 'PEPM900101MDGRRR01',
                elector_key: 'EJLPMA90010110M100',
                voter_cic: null,
                voter_ocr: null,
                voter_section: null,
                voter_issue_year: null,
              },
              role: 'primary' as const,
              seeks_consecutive_election: false,
              details: { occupation: 'Abogada' },
            },
          ],
        },
      ],
    }

    const result = await updateApplicationDraft({
      applicationId: 41,
      payload,
    })

    expect(result.lock_version).toBe(2)
    expect(apiRequestMock).toHaveBeenCalledWith(
      '/api/sirc/applications/41/draft',
      { method: 'PATCH', body: payload },
    )
  })

  it('patches the draft with only the registration to remove and its lock version', async () => {
    apiRequestMock.mockResolvedValue({
      success: true,
      data: { application: { ...applicationDraftFixture, lock_version: 3 } },
    })

    const result = await updateApplicationDraft({
      applicationId: 41,
      payload: { lock_version: 2, remove_registration_ids: [81] },
    })

    expect(result.lock_version).toBe(3)
    expect(apiRequestMock).toHaveBeenCalledWith(
      '/api/sirc/applications/41/draft',
      {
        method: 'PATCH',
        body: { lock_version: 2, remove_registration_ids: [81] },
      },
    )
  })

  it('normalizes an omitted alliance relation to null in the draft', async () => {
    const application = Object.fromEntries(
      Object.entries(applicationDraftFixture).filter(
        ([field]) => field !== 'alliance_id',
      ),
    )
    apiRequestMock.mockResolvedValue({
      success: true,
      data: {
        application: {
          ...application,
          registrations: [
            {
              id: 51,
              electoral_contest_id: 12,
              registration_modality: 'legislative_district_formula',
              office_type: 'local_deputy',
              election_principle: 'majority_relative',
              scope_type: 'district',
              electoral_district_id: 4,
              municipality_id: null,
              competent_authority_type: 'municipal_council',
              competent_municipality_id: 5,
              sponsoring_party_id: 3,
              list_position: null,
              status: 'draft',
              registration_type: 'ordinary',
              contest: {
                id: 12,
                code: 'DIP-MR',
                name: 'Diputaciones locales',
                type: 'legislative',
              },
              sponsoring_party: {
                id: 3,
                name: 'Partido de prueba',
                acronym: 'PDP',
              },
              alliance: null,
              documents: [],
              members: [
                {
                  id: 71,
                  candidate_person_id: 81,
                  alliance_nomination_assignment_id: null,
                  role: 'primary',
                  seeks_consecutive_election: false,
                  previous_election_data: null,
                  person: {
                    id: 81,
                    full_name: 'MARÍA EJEMPLO',
                    given_names: 'MARÍA',
                    paternal_surname: 'EJEMPLO',
                    maternal_surname: null,
                    birth_date: '1990-01-01',
                    birth_country_id: 1,
                    birth_state_name: null,
                    birth_municipality_name: null,
                    parity_gender: 'female',
                  },
                  nomination_assignment: null,
                  details: null,
                  documents: [],
                  affirmative_actions: [],
                },
              ],
            },
          ],
        },
      },
    })

    const result = await getApplicationDraft(41)

    expect(result.alliance_id).toBeNull()
    expect(result.registrations[0]?.alliance_id).toBeNull()
  })

  it('requests only the contests from the active electoral process', async () => {
    apiRequestMock.mockResolvedValue({
      data: [
        {
          id: 12,
          electoral_process_id: 7,
          code: 'DIP-MR',
          type: 'legislative',
          name: 'Diputaciones locales',
          status: 'active',
        },
      ],
    })

    const result = await getElectoralContests(7)

    expect(result).toHaveLength(1)
    expect(result[0]?.type).toBe('legislative')
    expect(apiRequestMock).toHaveBeenCalledWith('/api/sirc/contests/search', {
      method: 'POST',
      signal: undefined,
      body: {
        search: {
          page: 1,
          limit: 25,
          filters: [
            {
              field: 'electoral_process_id',
              operator: '=',
              value: 7,
            },
          ],
          sorts: [{ field: 'code', direction: 'asc' }],
        },
      },
    })
  })

  it('rejects a stale or structurally unsafe payload before the request', () => {
    expect(() =>
      applicationDraftUpdateSchema.parse({
        lock_version: 0,
        unrecognized_server_field: true,
      }),
    ).toThrow()
  })

  it('extracts the current version only from a draft conflict', () => {
    const conflict = new ApiError('El borrador cambió.', {
      status: 409,
      code: 'DRAFT_VERSION_CONFLICT',
      context: { current_lock_version: 8 },
    })

    expect(getDraftVersionConflict(conflict)).toEqual({
      currentLockVersion: 8,
    })
    expect(
      getDraftVersionConflict(
        new ApiError('Bloqueado.', { status: 409, code: 'APPLICATION_LOCKED' }),
      ),
    ).toBeNull()
  })

  it('prevalidates the complete aggregate before presentation', async () => {
    apiRequestMock.mockResolvedValue({
      success: true,
      data: {
        valid: false,
        issues: [
          {
            code: 'REQUIRED_DOCUMENT_MISSING',
            path: 'documents.signed_registration_request',
            message: 'Falta un documento obligatorio de la solicitud.',
          },
        ],
        lock_version: 4,
      },
    })

    const result = await prevalidateApplication(41)

    expect(result.valid).toBe(false)
    expect(result.issues[0]?.code).toBe('REQUIRED_DOCUMENT_MISSING')
    expect(apiRequestMock).toHaveBeenCalledWith(
      '/api/sirc/applications/41/prevalidate',
      { method: 'POST' },
    )
  })

  it('presents the application with an explicit idempotency key', async () => {
    apiRequestMock.mockResolvedValue({
      success: true,
      data: {
        application: {
          id: 41,
          folio: 'SIRC-2026-000041',
          status: 'submitted',
          submitted_at: '2026-08-04T18:00:00.000000Z',
          payload_hash: 'a'.repeat(64),
          lock_version: 5,
        },
      },
    })

    const result = await submitApplication({
      applicationId: 41,
      idempotencyKey: 'application-41-fixed-attempt',
    })

    expect(result.folio).toBe('SIRC-2026-000041')
    expect(apiRequestMock).toHaveBeenCalledWith(
      '/api/sirc/applications/41/submit',
      {
        method: 'POST',
        headers: { 'Idempotency-Key': 'application-41-fixed-attempt' },
      },
    )
  })

  it('loads, generates and downloads the electronic receipt', async () => {
    const receipt = {
      id: 9,
      status: 'ready',
      filename: 'COMPROBANTE_SIRC-2026-000041.xlsx',
      mime_type:
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      size_bytes: 12000,
      sha256: 'b'.repeat(64),
      schema_version: '2026-2027.1',
      generated_at: '2026-08-15T18:00:00.000000Z',
      message: null,
    }
    apiRequestMock
      .mockResolvedValueOnce({ success: true, data: { receipt } })
      .mockResolvedValueOnce({ success: true, data: { receipt } })
      .mockResolvedValueOnce({
        success: true,
        data: {
          url: 'https://files.example.test/comprobante.xlsx',
          expires_in_minutes: 10,
        },
      })

    await expect(getApplicationReceipt(41)).resolves.toEqual(receipt)
    await expect(generateApplicationReceipt(41)).resolves.toEqual(receipt)
    await expect(getApplicationReceiptDownload(41)).resolves.toEqual({
      url: 'https://files.example.test/comprobante.xlsx',
      expiresInMinutes: 10,
    })

    expect(apiRequestMock).toHaveBeenNthCalledWith(
      1,
      '/api/sirc/applications/41/receipt',
      { signal: undefined },
    )
    expect(apiRequestMock).toHaveBeenNthCalledWith(
      2,
      '/api/sirc/applications/41/receipt',
      { method: 'POST' },
    )
    expect(apiRequestMock).toHaveBeenNthCalledWith(
      3,
      '/api/sirc/applications/41/receipt/download',
    )
  })

  it('loads the country catalog through the Lomkit search endpoint', async () => {
    apiRequestMock.mockResolvedValue({
      data: [{ id: 1, alpha3: 'MEX', name: 'MÉXICO' }],
      current_page: 1,
      last_page: 1,
      per_page: 300,
      total: 1,
    })

    await expect(getCountries()).resolves.toEqual([
      { id: 1, alpha3: 'MEX', name: 'MÉXICO' },
    ])
    expect(apiRequestMock).toHaveBeenCalledWith('/api/sirc/countries/search', {
      method: 'POST',
      body: {
        search: {
          page: 1,
          limit: 300,
          sorts: [{ field: 'name', direction: 'asc' }],
        },
      },
    })
  })

  it('updates editable identity data within the draft application', async () => {
    apiRequestMock.mockResolvedValue({ success: true, data: { person: {} } })

    const payload = {
      application_id: 41,
      given_names: 'MARÍA ELENA',
      paternal_surname: 'EJEMPLO',
      maternal_surname: 'LÓPEZ',
      birth_date: '1985-04-16',
      birth_country_id: 1,
      birth_state_name: 'DURANGO',
      birth_municipality_name: 'DURANGO',
      parity_gender: 'female' as const,
      voter_section: '0123',
      voter_issue_year: 2024,
    }

    await updateCandidateIdentity({ personId: 81, payload })

    expect(apiRequestMock).toHaveBeenCalledWith(
      '/api/sirc/candidate-people/81',
      { method: 'PATCH', body: payload },
    )
  })

  it('loads saved identity data without linking the previous person record', async () => {
    apiRequestMock.mockResolvedValue({
      success: true,
      data: {
        suggestion: {
          given_names: 'MARÍA ELENA',
          paternal_surname: 'EJEMPLO',
          maternal_surname: 'LÓPEZ',
          birth_date: '1990-01-01',
          birth_country_id: 1,
          birth_state_name: 'DURANGO',
          birth_municipality_name: 'DURANGO',
          parity_gender: 'female',
          curp: 'PEPM900101MDGRRR01',
          elector_key: 'PRPRMR90010110M100',
          voter_cic: null,
          voter_ocr: null,
          voter_section: '0123',
          voter_issue_year: 2024,
        },
      },
    })

    const suggestion = await getCandidateIdentitySuggestion({
      applicationId: 41,
      registrationId: 51,
      identifiers: { curp: 'PEPM900101MDGRRR01' },
    })

    expect(suggestion?.given_names).toBe('MARÍA ELENA')
    expect(suggestion).not.toHaveProperty('id')
    expect(apiRequestMock).toHaveBeenCalledWith(
      '/api/sirc/applications/41/registrations/51/identity-suggestion',
      {
        method: 'POST',
        body: { curp: 'PEPM900101MDGRRR01' },
      },
    )
  })
})

describe('presentation observations contract', () => {
  it('keeps nonblocking observations separate from impediments', async () => {
    const observation = {
      code: 'REQUIRED_DOCUMENT_MISSING',
      path: 'documents.signed_registration_request',
      message: 'Falta la solicitud firmada.',
    }
    apiRequestMock.mockResolvedValueOnce({
      success: true,
      data: {
        valid: true,
        issues: [],
        observations: [observation],
        lock_version: 2,
      },
    })
    const result = await prevalidateApplication(41)
    expect(result.valid).toBe(true)
    expect(result.issues).toEqual([])
    expect(result.observations).toEqual([observation])
    expect(apiRequestMock).toHaveBeenLastCalledWith(
      '/api/sirc/applications/41/prevalidate',
      { method: 'POST' },
    )
  })
})
