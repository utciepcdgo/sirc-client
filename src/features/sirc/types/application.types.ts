import type { z } from 'zod'

import type {
  applicationComplianceResponseSchema,
  applicationDraftSchema,
  applicationPrevalidationResponseSchema,
  applicationReceiptSchema,
  applicationSubmissionResponseSchema,
  countrySchema,
  electoralContestSchema,
  municipalitySchema,
  registrationApplicationSchema,
} from '#/features/sirc/schemas/application.schemas'

export type RegistrationApplication = z.infer<
  typeof registrationApplicationSchema
>

export type ApplicationDraft = z.infer<typeof applicationDraftSchema>

export type ApplicationCompliance = z.infer<
  typeof applicationComplianceResponseSchema
>['data']['summary']

export type ApplicationPrevalidation = z.infer<
  typeof applicationPrevalidationResponseSchema
>['data']

export type ApplicationSubmission = z.infer<
  typeof applicationSubmissionResponseSchema
>['data']['application']

export type ApplicationReceipt = z.infer<typeof applicationReceiptSchema>

export type Municipality = z.infer<typeof municipalitySchema>
export type Country = z.infer<typeof countrySchema>
export type ElectoralContest = z.infer<typeof electoralContestSchema>

type CreateApplicationBase = {
  electoral_process_id: number
}

type PoliticalPartyApplicationPayload = CreateApplicationBase & {
  political_party_id: number
  alliance_id?: never
  independent_applicant_id?: never
}

type AllianceApplicationPayload = CreateApplicationBase & {
  political_party_id?: never
  alliance_id: number
  independent_applicant_id?: never
}

type IndependentApplicationPayload = CreateApplicationBase & {
  political_party_id?: never
  alliance_id?: never
  independent_applicant_id: number
}

export type CreateApplicationPayload =
  | PoliticalPartyApplicationPayload
  | AllianceApplicationPayload
  | IndependentApplicationPayload

export type ApplicationSearchParams = {
  page?: number
  processId?: number
  status?: string
}
