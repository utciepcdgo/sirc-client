import { queryOptions } from '@tanstack/react-query'

import { apiRequest } from '#/features/sirc/api/client'
import { sircContextResponseSchema } from '#/features/sirc/schemas/context.schemas'
import type { SircContext } from '#/features/sirc/types/context.types'

export const sircQueryKeys = {
  all: ['sirc'] as const,
  context: () => [...sircQueryKeys.all, 'context'] as const,
  applications: () => [...sircQueryKeys.all, 'applications'] as const,
  application: (applicationId: number) =>
    [...sircQueryKeys.applications(), 'detail', applicationId] as const,
  applicationCompliance: (applicationId: number) =>
    [...sircQueryKeys.application(applicationId), 'compliance'] as const,
  applicationDocumentRequirements: (applicationId: number) =>
    [
      ...sircQueryKeys.application(applicationId),
      'document-requirements',
    ] as const,
  applicationReceipt: (applicationId: number) =>
    [...sircQueryKeys.application(applicationId), 'receipt'] as const,
  registrationDossier: (applicationId: number, registrationId: number) =>
    [
      ...sircQueryKeys.application(applicationId),
      'registrations',
      registrationId,
      'dossier',
    ] as const,
  applicationFormSchema: (context: {
    processId: number
    electionId: number
    registrationModality: string
    officeType: string
    electoralDistrictId?: number | null
    municipalityId?: number | null
    allianceId?: number | null
    listPosition?: number | null
    memberRole: string
  }) => [...sircQueryKeys.all, 'form-schema', context] as const,
  contests: (processId: number) =>
    [...sircQueryKeys.all, 'contests', processId] as const,
  applicationList: (filters: {
    page: number
    processId?: number
    status?: string
  }) => [...sircQueryKeys.applications(), 'list', filters] as const,
  municipalities: () => [...sircQueryKeys.all, 'municipalities'] as const,
  countries: () => [...sircQueryKeys.all, 'countries'] as const,
}

export const sircContextQueryOptions = () =>
  queryOptions({
    queryKey: sircQueryKeys.context(),
    queryFn: getSircContext,
    staleTime: 60_000,
    retry: false,
  })

export async function getSircContext(): Promise<SircContext> {
  const response = await apiRequest<unknown>('/api/sirc/context')
  return sircContextResponseSchema.parse(response).data
}
