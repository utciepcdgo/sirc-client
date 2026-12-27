import { mutationOptions, queryOptions } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'

import { ApiError, apiRequest } from '#/features/sirc/api/client'
import { sircQueryKeys } from '#/features/sirc/api/context.api'
import {
  applicationComplianceResponseSchema,
  applicationDraftResponseSchema,
  applicationPrevalidationResponseSchema,
  applicationReceiptDownloadResponseSchema,
  applicationReceiptResponseSchema,
  applicationResponseSchema,
  applicationSearchResponseSchema,
  applicationSubmissionResponseSchema,
  countrySearchResponseSchema,
  electoralContestSearchResponseSchema,
  municipalitySearchResponseSchema,
} from '#/features/sirc/schemas/application.schemas'
import {
  applicationDraftUpdateSchema,
  applicationDocumentRequirementsResponseSchema,
  applicationFormSchemaParamsSchema,
  applicationFormSchemaResponseSchema,
  candidateIdentityUpdateInputSchema,
  candidateIdentitySuggestionResponseSchema,
} from '#/features/sirc/schemas/application-editor.schemas'
import type {
  ApplicationFormSchema,
  ApplicationFormSchemaParams,
  ApplicationDocumentRequirements,
  CandidateIdentityUpdateInput,
  CandidateIdentitySuggestion,
  UpdateApplicationDraftInput,
} from '#/features/sirc/types/application-editor.types'
import type {
  ApplicationCompliance,
  ApplicationDraft,
  ApplicationSearchParams,
  ApplicationPrevalidation,
  ApplicationReceipt,
  ApplicationSubmission,
  CreateApplicationPayload,
  ElectoralContest,
  Municipality,
  Country,
  RegistrationApplication,
} from '#/features/sirc/types/application.types'
import type { LomkitSearchResult } from '#/features/sirc/types/api.types'

const APPLICATION_PAGE_SIZE = 25

export const applicationDraftQueryOptions = (applicationId: number) =>
  queryOptions({
    queryKey: sircQueryKeys.application(applicationId),
    queryFn: ({ signal }) => getApplicationDraft(applicationId, signal),
    staleTime: 15_000,
  })

export const applicationComplianceQueryOptions = (applicationId: number) =>
  queryOptions({
    queryKey: sircQueryKeys.applicationCompliance(applicationId),
    queryFn: ({ signal }) => getApplicationCompliance(applicationId, signal),
    staleTime: 10_000,
  })

export const applicationDocumentRequirementsQueryOptions = (
  applicationId: number,
) =>
  queryOptions({
    queryKey: sircQueryKeys.applicationDocumentRequirements(applicationId),
    queryFn: ({ signal }) =>
      getApplicationDocumentRequirements(applicationId, signal),
    staleTime: 10_000,
  })

export const applicationReceiptQueryOptions = (applicationId: number) =>
  queryOptions({
    queryKey: sircQueryKeys.applicationReceipt(applicationId),
    queryFn: ({ signal }) => getApplicationReceipt(applicationId, signal),
    staleTime: 60_000,
  })

export const applicationFormSchemaQueryOptions = (
  params: ApplicationFormSchemaParams,
) => {
  const normalized = applicationFormSchemaParamsSchema.parse(params)

  return queryOptions({
    queryKey: sircQueryKeys.applicationFormSchema(normalized),
    queryFn: ({ signal }) => getApplicationFormSchema(normalized, signal),
    staleTime: 5 * 60_000,
  })
}

export const applicationDraftMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationFn: updateApplicationDraft,
    onSuccess: (application) => {
      queryClient.setQueryData(
        sircQueryKeys.application(application.id),
        application,
      )
      void queryClient.invalidateQueries({
        queryKey: sircQueryKeys.applicationCompliance(application.id),
      })
      void queryClient.invalidateQueries({
        queryKey: sircQueryKeys.applicationDocumentRequirements(application.id),
      })
    },
  })

export const applicationsQueryOptions = ({
  page = 1,
  processId,
  status,
}: ApplicationSearchParams = {}) =>
  queryOptions({
    queryKey: sircQueryKeys.applicationList({
      page,
      processId,
      status,
    }),
    queryFn: ({ signal }) =>
      searchApplications({ page, processId, status }, signal),
    staleTime: 15_000,
  })

export const municipalitiesQueryOptions = () =>
  queryOptions({
    queryKey: sircQueryKeys.municipalities(),
    queryFn: getMunicipalities,
    staleTime: 5 * 60_000,
  })

export const countriesQueryOptions = () =>
  queryOptions({
    queryKey: sircQueryKeys.countries(),
    queryFn: getCountries,
    staleTime: 60 * 60_000,
  })

export const electoralContestsQueryOptions = (processId: number) =>
  queryOptions({
    queryKey: sircQueryKeys.contests(processId),
    queryFn: ({ signal }) => getElectoralContests(processId, signal),
    staleTime: 5 * 60_000,
  })

export async function searchApplications(
  { page = 1, processId, status }: ApplicationSearchParams = {},
  signal?: AbortSignal,
): Promise<LomkitSearchResult<RegistrationApplication>> {
  const filters = [
    ...(processId
      ? [
          {
            field: 'electoral_process_id',
            operator: '=' as const,
            value: processId,
          },
        ]
      : []),
    ...(status
      ? [{ field: 'status', operator: '=' as const, value: status }]
      : []),
  ]

  const response = await apiRequest<unknown>('/api/sirc/applications/search', {
    method: 'POST',
    signal,
    body: {
      search: {
        page,
        limit: APPLICATION_PAGE_SIZE,
        ...(filters.length ? { filters } : {}),
        sorts: [{ field: 'updated_at', direction: 'desc' }],
      },
    },
  })

  const parsed = applicationSearchResponseSchema.parse(response)

  return {
    data: parsed.data ?? [],
    pagination: {
      currentPage: parsed.current_page ?? page,
      lastPage: parsed.last_page ?? 1,
      perPage: parsed.per_page ?? APPLICATION_PAGE_SIZE,
      total: parsed.total ?? parsed.data?.length ?? 0,
    },
  }
}

export async function createApplication(
  payload: CreateApplicationPayload,
): Promise<RegistrationApplication> {
  const response = await apiRequest<unknown>('/api/sirc/applications', {
    method: 'POST',
    body: payload,
  })

  return applicationResponseSchema.parse(response).data.application
}

export async function getApplicationDraft(
  applicationId: number,
  signal?: AbortSignal,
): Promise<ApplicationDraft> {
  const response = await apiRequest<unknown>(
    `/api/sirc/applications/${applicationId}/draft`,
    { signal },
  )

  return applicationDraftResponseSchema.parse(response).data.application
}

export async function getApplicationCompliance(
  applicationId: number,
  signal?: AbortSignal,
): Promise<ApplicationCompliance> {
  const response = await apiRequest<unknown>(
    `/api/sirc/applications/${applicationId}/compliance`,
    { signal },
  )

  return applicationComplianceResponseSchema.parse(response).data.summary
}

export async function getApplicationDocumentRequirements(
  applicationId: number,
  signal?: AbortSignal,
): Promise<ApplicationDocumentRequirements> {
  const response = await apiRequest<unknown>(
    `/api/sirc/applications/${applicationId}/document-requirements`,
    { signal },
  )

  return applicationDocumentRequirementsResponseSchema.parse(response).data
}

export async function getApplicationFormSchema(
  params: ApplicationFormSchemaParams,
  signal?: AbortSignal,
): Promise<ApplicationFormSchema> {
  const normalized = applicationFormSchemaParamsSchema.parse(params)
  const search = new URLSearchParams({
    election_id: String(normalized.electionId),
    registration_modality: normalized.registrationModality,
    office_type: normalized.officeType,
    member_role: normalized.memberRole,
  })

  if (normalized.electoralDistrictId != null) {
    search.set('electoral_district_id', String(normalized.electoralDistrictId))
  }
  if (normalized.municipalityId != null) {
    search.set('municipality_id', String(normalized.municipalityId))
  }
  if (normalized.allianceId != null) {
    search.set('alliance_id', String(normalized.allianceId))
  }
  if (normalized.listPosition != null) {
    search.set('list_position', String(normalized.listPosition))
  }

  const response = await apiRequest<unknown>(
    `/api/sirc/processes/${normalized.processId}/form-schema?${search.toString()}`,
    { signal },
  )

  return applicationFormSchemaResponseSchema.parse(response).data
}

export async function updateApplicationDraft({
  applicationId,
  payload,
}: UpdateApplicationDraftInput): Promise<ApplicationDraft> {
  const normalized = applicationDraftUpdateSchema.parse(payload)
  const response = await apiRequest<unknown>(
    `/api/sirc/applications/${applicationId}/draft`,
    {
      method: 'PATCH',
      body: normalized,
    },
  )

  return applicationDraftResponseSchema.parse(response).data.application
}

export async function prevalidateApplication(
  applicationId: number,
): Promise<ApplicationPrevalidation> {
  const response = await apiRequest<unknown>(
    `/api/sirc/applications/${applicationId}/prevalidate`,
    { method: 'POST' },
  )

  return applicationPrevalidationResponseSchema.parse(response).data
}

export async function submitApplication({
  applicationId,
  idempotencyKey,
}: {
  applicationId: number
  idempotencyKey: string
}): Promise<ApplicationSubmission> {
  const response = await apiRequest<unknown>(
    `/api/sirc/applications/${applicationId}/submit`,
    {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
    },
  )

  return applicationSubmissionResponseSchema.parse(response).data.application
}

export async function getApplicationReceipt(
  applicationId: number,
  signal?: AbortSignal,
): Promise<ApplicationReceipt | null> {
  const response = await apiRequest<unknown>(
    `/api/sirc/applications/${applicationId}/receipt`,
    { signal },
  )

  return applicationReceiptResponseSchema.parse(response).data.receipt
}

export async function generateApplicationReceipt(
  applicationId: number,
): Promise<ApplicationReceipt> {
  const response = await apiRequest<unknown>(
    `/api/sirc/applications/${applicationId}/receipt`,
    { method: 'POST' },
  )
  const receipt = applicationReceiptResponseSchema.parse(response).data.receipt
  if (receipt === null) {
    throw new Error('El servidor no devolvió el comprobante generado.')
  }

  return receipt
}

export async function getApplicationReceiptDownload(
  applicationId: number,
): Promise<{ url: string; expiresInMinutes: number }> {
  const response = await apiRequest<unknown>(
    `/api/sirc/applications/${applicationId}/receipt/download`,
  )
  const parsed = applicationReceiptDownloadResponseSchema.parse(response).data

  return { url: parsed.url, expiresInMinutes: parsed.expires_in_minutes }
}

export async function updateCandidateIdentity({
  personId,
  payload,
}: {
  personId: number
  payload: CandidateIdentityUpdateInput
}): Promise<void> {
  const normalized = candidateIdentityUpdateInputSchema.parse(payload)
  await apiRequest<unknown>(`/api/sirc/candidate-people/${personId}`, {
    method: 'PATCH',
    body: normalized,
  })
}

export async function getCandidateIdentitySuggestion({
  applicationId,
  registrationId,
  identifiers,
}: {
  applicationId: number
  registrationId: number
  identifiers: { curp?: string; elector_key?: string }
}): Promise<CandidateIdentitySuggestion | null> {
  const response = await apiRequest<unknown>(
    `/api/sirc/applications/${applicationId}/registrations/${registrationId}/identity-suggestion`,
    {
      method: 'POST',
      body: identifiers,
    },
  )

  return candidateIdentitySuggestionResponseSchema.parse(response).data
    .suggestion
}

export function getDraftVersionConflict(
  error: unknown,
): { currentLockVersion: number | null } | null {
  if (!(error instanceof ApiError) || error.code !== 'DRAFT_VERSION_CONFLICT') {
    return null
  }

  const currentLockVersion = error.context.current_lock_version

  return {
    currentLockVersion:
      typeof currentLockVersion === 'number' ? currentLockVersion : null,
  }
}

export async function getMunicipalities(): Promise<Municipality[]> {
  const response = await apiRequest<unknown>(
    '/api/sanctioned/municipalities/search',
    {
      method: 'POST',
      body: {
        search: {
          page: 1,
          limit: 50,
          sorts: [{ field: 'name', direction: 'asc' }],
        },
      },
    },
  )

  return municipalitySearchResponseSchema.parse(response).data ?? []
}

export async function getCountries(): Promise<Country[]> {
  const response = await apiRequest<unknown>('/api/sirc/countries/search', {
    method: 'POST',
    body: {
      search: {
        page: 1,
        limit: 300,
        sorts: [{ field: 'name', direction: 'asc' }],
      },
    },
  })

  return countrySearchResponseSchema.parse(response).data ?? []
}

export async function getElectoralContests(
  processId: number,
  signal?: AbortSignal,
): Promise<ElectoralContest[]> {
  const response = await apiRequest<unknown>('/api/sirc/contests/search', {
    method: 'POST',
    signal,
    body: {
      search: {
        page: 1,
        limit: 25,
        filters: [
          {
            field: 'electoral_process_id',
            operator: '=',
            value: processId,
          },
        ],
        sorts: [{ field: 'code', direction: 'asc' }],
      },
    },
  })

  return electoralContestSearchResponseSchema.parse(response).data ?? []
}
