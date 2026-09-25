import type { z } from 'zod'

import type {
  candidacySubstitutionMutationSchema,
  registrationDossierSchema,
  requirementResponseMutationSchema,
  substitutionCauseSchema,
} from '#/features/sirc/schemas/dossier.schemas'

export type RegistrationDossier = z.infer<typeof registrationDossierSchema>
export type SubstitutionCause = z.infer<typeof substitutionCauseSchema>
export type CandidacySubstitution = z.infer<
  typeof candidacySubstitutionMutationSchema
>['data']['substitution']
export type RequirementResponse = z.infer<
  typeof requirementResponseMutationSchema
>['data']['response']
