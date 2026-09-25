import type { z } from 'zod'

import type {
  applicationDraftUpdateSchema,
  applicationDocumentRequirementsResponseSchema,
  applicationFormSchema,
  applicationFormSchemaParamsSchema,
  candidateIdentityUpdateInputSchema,
  candidateIdentitySuggestionSchema,
  candidacyMemberRoleSchema,
  candidacyOfficeTypeSchema,
  registrationModalitySchema,
} from '#/features/sirc/schemas/application-editor.schemas'

export type RegistrationModality = z.infer<typeof registrationModalitySchema>
export type CandidacyOfficeType = z.infer<typeof candidacyOfficeTypeSchema>
export type CandidacyMemberRole = z.infer<typeof candidacyMemberRoleSchema>
export type CandidateIdentityUpdateInput = z.infer<
  typeof candidateIdentityUpdateInputSchema
>
export type CandidateIdentitySuggestion = z.infer<
  typeof candidateIdentitySuggestionSchema
>
export type ApplicationFormSchemaParams = z.infer<
  typeof applicationFormSchemaParamsSchema
>
export type ApplicationFormSchema = z.infer<typeof applicationFormSchema>
export type ApplicationDocumentRequirements = z.infer<
  typeof applicationDocumentRequirementsResponseSchema
>['data']
export type ApplicationDraftUpdate = z.infer<
  typeof applicationDraftUpdateSchema
>

export type UpdateApplicationDraftInput = {
  applicationId: number
  payload: ApplicationDraftUpdate
}
