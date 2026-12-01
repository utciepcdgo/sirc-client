import { mutationOptions, queryOptions } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'

import { apiRequest } from '#/features/sirc/api/client'
import { sircQueryKeys } from '#/features/sirc/api/context.api'
import {
  candidacySubstitutionMutationSchema,
  registrationDossierResponseSchema,
  requirementResponseMutationSchema,
} from '#/features/sirc/schemas/dossier.schemas'
import type {
  RegistrationDossier,
  RequirementResponse,
  SubstitutionCause,
  CandidacySubstitution,
} from '#/features/sirc/types/dossier.types'

export const registrationDossierQueryOptions = (
  applicationId: number,
  registrationId: number,
) =>
  queryOptions({
    queryKey: sircQueryKeys.registrationDossier(applicationId, registrationId),
    queryFn: ({ signal }) => getRegistrationDossier(registrationId, signal),
    staleTime: 15_000,
  })

export const requirementResponseMutationOptions = (
  queryClient: QueryClient,
  applicationId: number,
  registrationId: number,
) =>
  mutationOptions({
    mutationFn: respondToRequirement,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: sircQueryKeys.registrationDossier(
            applicationId,
            registrationId,
          ),
        }),
        queryClient.invalidateQueries({
          queryKey: sircQueryKeys.application(applicationId),
        }),
      ])
    },
  })

export async function getRegistrationDossier(
  registrationId: number,
  signal?: AbortSignal,
): Promise<RegistrationDossier> {
  const response = await apiRequest<unknown>(
    `/api/sirc/registrations/${registrationId}/dossier`,
    { signal },
  )

  return registrationDossierResponseSchema.parse(response).data.dossier
}

export async function respondToRequirement({
  requirementId,
  response,
  documentIds,
}: {
  requirementId: number
  response: string
  documentIds: number[]
}): Promise<RequirementResponse> {
  const payload = await apiRequest<unknown>(
    `/api/sirc/requirements/${requirementId}/responses`,
    {
      method: 'POST',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: {
        response: response.trim(),
        document_ids: [...new Set(documentIds)].sort((a, b) => a - b),
      },
    },
  )

  return requirementResponseMutationSchema.parse(payload).data.response
}

export async function createCandidacySubstitution({
  registrationId,
  cause,
  reason,
  destinationApplicationId,
  originalMemberId,
}: {
  registrationId: number
  cause: SubstitutionCause
  reason: string
  destinationApplicationId?: number
  originalMemberId?: number
}): Promise<CandidacySubstitution> {
  const payload = await apiRequest<unknown>(
    `/api/sirc/registrations/${registrationId}/${cause === 'data_correction' ? 'data-corrections' : 'substitutions'}`,
    {
      method: 'POST',
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: {
        ...(cause === 'data_correction'
          ? {}
          : { cause, reason: reason.trim() }),
        ...(originalMemberId === undefined
          ? {}
          : { original_member_id: originalMemberId }),
        ...(destinationApplicationId === undefined
          ? {}
          : { destination_application_id: destinationApplicationId }),
      },
    },
  )

  return candidacySubstitutionMutationSchema.parse(payload).data.substitution
}
