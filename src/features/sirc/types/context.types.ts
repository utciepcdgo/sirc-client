import type { z } from 'zod'

import type {
  sircAssignmentSchema,
  sircContextResponseSchema,
  sircDistrictSchema,
  sircIndependentApplicantSchema,
  sircNominationAssignmentSchema,
  sircPoliticalPartySchema,
  sircProcessSchema,
} from '#/features/sirc/schemas/context.schemas'

export type SircAssignment = z.infer<typeof sircAssignmentSchema>
export type SircPoliticalParty = z.infer<typeof sircPoliticalPartySchema>
export type SircDistrict = z.infer<typeof sircDistrictSchema>
export type SircIndependentApplicant = z.infer<
  typeof sircIndependentApplicantSchema
>
export type SircNominationAssignment = z.infer<
  typeof sircNominationAssignmentSchema
>
export type SircProcess = z.infer<typeof sircProcessSchema>
export type SircContext = z.infer<typeof sircContextResponseSchema>['data']
