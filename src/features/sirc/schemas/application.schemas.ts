import { z } from 'zod'
import { normalizeDateOnly } from '#/features/sirc/lib/date-only'

import {
  candidacyMemberRoleSchema,
  candidacyOfficeTypeSchema,
  registrationModalitySchema,
} from '#/features/sirc/schemas/application-editor.schemas'

export const applicationStatusSchema = z.enum([
  'draft',
  'submitted',
  'under_review',
  'requirements_pending',
  'resolved',
  'cancelled',
])

const nullableRelationIdSchema = z
  .number()
  .nullish()
  .transform((value) => value ?? null)

const allianceSummarySchema = z.object({
  id: z.number(),
  name: z.string(),
  acronym: z.string().nullable(),
  type: z.enum([
    'total_coalition',
    'partial_coalition',
    'flexible_coalition',
    'common_candidacy',
  ]),
  emblem_url: z.string().nullable(),
})

export const registrationApplicationSchema = z
  .object({
    id: z.number(),
    electoral_process_id: z.number(),
    political_party_id: z.number().nullable(),
    alliance_id: nullableRelationIdSchema,
    alliance: allianceSummarySchema.nullable().optional(),
    independent_applicant_id: z.number().nullable(),
    folio: z.string().nullable().optional(),
    channel: z.enum(['online', 'physical']),
    status: z.string(),
    lock_version: z.number(),
    created_by_user_id: z.number(),
    submitted_by_user_id: z.number().nullable().optional(),
    submitted_at: z.string().nullable().optional(),
    payload_hash: z.string().nullable().optional(),
    registrations_count: z.number().int().nonnegative().optional().default(0),
    members_count: z.number().int().nonnegative().optional().default(0),
    created_at: z.string(),
    updated_at: z.string(),
  })
  .passthrough()

export const electoralContestSchema = z
  .object({
    id: z.number(),
    electoral_process_id: z.number(),
    code: z.string(),
    type: z.enum(['legislative', 'municipal', 'gubernatorial']),
    name: z.string(),
    status: z.string(),
  })
  .passthrough()

export const electoralContestSearchResponseSchema = z
  .object({
    data: z.array(electoralContestSchema).optional(),
  })
  .passthrough()

export const applicationDocumentSchema = z
  .object({
    id: z.number(),
    type: z.string(),
    original_name: z.string().optional(),
    name: z.string().optional(),
    mime_type: z.string().optional(),
    size_bytes: z.number().int().nonnegative().nullish(),
    status: z.string(),
    scan_status: z.string(),
    verification_status: z.string(),
    version: z.number().optional(),
    confirmed_at: z.string().nullable().optional(),
  })
  .passthrough()

const candidacyMemberDetailsSchema = z
  .object({
    occupation: z.string().nullable().optional(),
    residence_condition: z
      .enum(['state_native', 'non_native', 'migrant'])
      .nullable()
      .optional(),
    address_street: z.string().nullable().optional(),
    address_exterior_number: z.string().nullable().optional(),
    address_interior_number: z.string().nullable().optional(),
    address_neighborhood: z.string().nullable().optional(),
    address_postal_code: z.string().nullable().optional(),
    address_municipality_id: z.number().nullable().optional(),
    address_municipality_name: z.string().nullable().optional(),
    address_state_name: z.string().nullable().optional(),
    address_country_code: z.string().nullable().optional(),
    residence_started_on: z
      .string()
      .transform(normalizeDateOnly)
      .nullable()
      .optional(),
    declared_residence_years: z.string().nullable().optional(),
    ballot_nickname: z.string().nullable().optional(),
    ballot_photo_document_id: z.number().nullable().optional(),
    statutory_selection_declared: z.boolean().optional(),
    rights_in_full_force_declared: z.boolean().optional(),
    eligibility_declarations: z
      .record(z.string(), z.unknown())
      .nullable()
      .optional(),
  })
  .passthrough()

const candidateAffirmativeActionSchema = z
  .object({
    id: z.number().optional(),
    affirmative_action_category_id: z.number(),
    gender_id: z.number().nullable().optional(),
    evidence_document_id: z.number().nullable().optional(),
    category: z
      .object({
        id: z.number(),
        code: z.string(),
        name: z.string(),
        description: z.string().nullable().optional(),
      })
      .nullable()
      .optional(),
    gender: z
      .object({ id: z.number(), name: z.string() })
      .nullable()
      .optional(),
  })
  .passthrough()

const candidacyPersonSchema = z
  .object({
    id: z.number(),
    full_name: z.string(),
    given_names: z.string(),
    paternal_surname: z.string(),
    maternal_surname: z.string().nullable(),
    birth_date: z.string().transform(normalizeDateOnly),
    birth_country_id: z.number().nullable(),
    birth_country: z
      .object({ id: z.number(), alpha3: z.string(), name: z.string() })
      .nullable()
      .optional(),
    birth_state_name: z.string().nullable(),
    birth_municipality_name: z.string().nullable(),
    parity_gender: z.enum(['female', 'male', 'non_binary']),
    voter_section: z.string().nullable().optional(),
    voter_issue_year: z.number().nullable().optional(),
  })
  .passthrough()

const candidacyMemberSchema = z
  .object({
    id: z.number(),
    candidate_person_id: z.number(),
    alliance_nomination_assignment_id: z.number().nullable(),
    role: candidacyMemberRoleSchema,
    seeks_consecutive_election: z.boolean(),
    previous_election_data: z
      .record(z.string(), z.unknown())
      .nullable()
      .optional(),
    person: candidacyPersonSchema.nullable(),
    nomination_assignment: z
      .object({
        id: z.number(),
        alliance_id: z.number(),
        political_party_id: z.number(),
        member_role: candidacyMemberRoleSchema,
        political_party: z.object({
          id: z.number(),
          name: z.string(),
          acronym: z.string().nullable(),
        }),
      })
      .nullable(),
    details: candidacyMemberDetailsSchema.nullable(),
    documents: z.array(applicationDocumentSchema),
    affirmative_actions: z.array(candidateAffirmativeActionSchema),
  })
  .passthrough()

const candidacyRegistrationSchema = z
  .object({
    id: z.number(),
    electoral_contest_id: z.number(),
    registration_modality: registrationModalitySchema,
    office_type: candidacyOfficeTypeSchema,
    election_principle: z.string(),
    scope_type: z.string(),
    electoral_district_id: z.number().nullable(),
    municipality_id: z.number().nullable(),
    competent_authority_type: z.enum(['general_council', 'municipal_council']),
    competent_municipality_id: z.number().nullable(),
    alliance_id: nullableRelationIdSchema,
    sponsoring_party_id: z.number().nullable(),
    proportional_list_id: z.number().nullable().optional(),
    list_position: z.number().nullable(),
    claimed_affirmative_action_category_id: z.number().nullable().optional(),
    status: z.string(),
    registration_type: z.string(),
    substitution_target_role: z.enum(['primary', 'substitute']).nullish(),
    is_data_correction: z.boolean().default(false),
    supersedes_registration_id: z.number().nullable().default(null),
    supersedes: z
      .object({
        id: z.number(),
        registration_application_id: z.number(),
      })
      .nullable()
      .default(null),
    contest: z
      .object({
        id: z.number(),
        code: z.string(),
        name: z.string(),
        type: z.string(),
      })
      .passthrough(),
    sponsoring_party: z
      .object({
        id: z.number(),
        name: z.string(),
        acronym: z.string(),
      })
      .nullable(),
    alliance: allianceSummarySchema.nullable(),
    documents: z.array(applicationDocumentSchema),
    members: z.array(candidacyMemberSchema),
  })
  .passthrough()

export const applicationDraftSchema = registrationApplicationSchema.extend({
  registrations: z.array(candidacyRegistrationSchema),
  documents: z.array(applicationDocumentSchema),
})

export const applicationResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    application: registrationApplicationSchema,
  }),
})

export const applicationDraftResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    application: applicationDraftSchema,
  }),
})

const complianceStatusSchema = z.enum([
  'met',
  'not_met',
  'in_progress',
  'not_applicable',
  'not_required',
])

const youngPersonAttentionSchema = z.enum([
  'informational',
  'attention',
  'priority',
])
const youngPersonStatusSchema = z.enum([
  'not_applicable',
  'pending_data',
  'preliminary_match',
  'observation',
  'pending_documentary_review',
])
const accreditationCounts = {
  accredited_formulas: z.number().int().nonnegative().optional(),
  pending_formulas: z.number().int().nonnegative().optional(),
  not_accredited_formulas: z.number().int().nonnegative().optional(),
}
const youngPersonCountSchema = z.object({
  ...accreditationCounts,
  required: z.number().int().nonnegative(),
  identified: z.number().int().nonnegative(),
  with_verified_birth_certificates: z.number().int().nonnegative(),
  pending: z.number().int().nonnegative(),
  status: youngPersonStatusSchema,
  attention: youngPersonAttentionSchema.nullish(),
})

export const youngPersonReviewSchema = z.object({
  reference: z.string(),
  scope: z.enum(['political_party', 'alliance']),
  lock_version: z.number().int().positive(),
  formulas: z.array(
    z.object({
      registration_id: z.number().int().positive(),
      status: youngPersonStatusSchema,
      attention: youngPersonAttentionSchema.optional(),
      message: z.string(),
    }),
  ),
  presented: youngPersonCountSchema,
  current_draft: youngPersonCountSchema.nullable(),
})

export const applicationComplianceResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    application_id: z.number().int().positive(),
    summary: z.object({
      young_person_review: youngPersonReviewSchema.optional(),
      capture: z.object({
        expected_people: z.number().int().nonnegative(),
        captured_people: z.number().int().nonnegative(),
        received_documents: z.number().int().nonnegative().optional(),
        verified_documents: z.number().int().nonnegative().optional(),
        by_sex: z.object({
          female: z.number().int().nonnegative(),
          male: z.number().int().nonnegative(),
          non_binary: z.number().int().nonnegative(),
          pending: z.number().int().nonnegative(),
        }),
      }),
      parity: z.array(
        z.object({
          political_party_id: z.number().nullable(),
          political_party_name: z.string(),
          election_type: z.string(),
          total_primary_candidates: z.number().int().nonnegative(),
          female_primary_candidates: z.number().int().nonnegative(),
          minimum_female_candidates: z.number().int().nonnegative(),
          status: complianceStatusSchema,
          message: z.string(),
        }),
      ),
      affirmative_actions: z.array(
        z.object({
          ...accreditationCounts,
          code: z.string(),
          name: z.string(),
          political_party_id: z.number().optional(),
          political_party_name: z.string().nullish(),
          election_type: z.string(),
          registered_formulas: z.number().int().nonnegative(),
          required_formulas: z.number().int().nonnegative(),
          missing_formulas: z.number().int().nonnegative(),
          status: complianceStatusSchema,
          message: z.string(),
        }),
      ),
      principle_minimums: z
        .array(
          z.object({
            principle: z.enum([
              'majority_relative',
              'proportional_representation',
            ]),
            election_type: z.string(),
            last_position: z.number().int().positive().nullable(),
            measure_names: z.array(z.string()),
            reference: z.string().nullable(),
            required_formulas: z.number().int().positive(),
            accredited_formulas: z.number().int().nonnegative(),
            pending_formulas: z.number().int().nonnegative(),
            not_accredited_formulas: z.number().int().nonnegative(),
            draft_formulas: z.number().int().nonnegative(),
            missing_formulas: z.number().int().nonnegative(),
            status: complianceStatusSchema,
          }),
        )
        .optional(),
      indigenous_requirement: z.object({
        ...accreditationCounts,
        registered_designated_districts: z.number().int().nonnegative(),
        declared_formulas: z.number().int().nonnegative(),
        complete_formulas: z.number().int().nonnegative(),
        missing_formulas: z.number().int().nonnegative(),
        status: complianceStatusSchema,
        message: z.string(),
      }),
    }),
  }),
})

export const applicationPrevalidationResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    valid: z.boolean(),
    observations: z
      .array(
        z.object({
          code: z.string(),
          path: z.string(),
          message: z.string(),
        }),
      )
      .default([]),
    issues: z.array(
      z.object({
        code: z.string(),
        path: z.string(),
        message: z.string(),
      }),
    ),
    lock_version: z.number().int().positive(),
  }),
})

export const applicationSubmissionResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    application: z.object({
      id: z.number().int().positive(),
      folio: z.string(),
      status: z.literal('submitted'),
      submitted_at: z.string(),
      payload_hash: z.string(),
      lock_version: z.number().int().positive(),
    }),
  }),
})

export const applicationReceiptSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(['pending', 'ready', 'failed']),
  filename: z.string(),
  mime_type: z.string(),
  size_bytes: z.number().int().nonnegative().nullable(),
  sha256: z.string().length(64).nullable(),
  schema_version: z.string(),
  generated_at: z.string().nullable(),
  message: z.string().nullable(),
})

export const applicationReceiptResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({ receipt: applicationReceiptSchema.nullable() }),
})

export const applicationReceiptDownloadResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    url: z.string().url(),
    expires_in_minutes: z.number().int().positive(),
  }),
})

export const applicationSearchResponseSchema = z
  .object({
    current_page: z.number().optional(),
    data: z.array(registrationApplicationSchema).optional(),
    last_page: z.number().optional(),
    per_page: z.number().optional(),
    total: z.number().optional(),
  })
  .passthrough()

export const municipalitySchema = z
  .object({
    id: z.number(),
    name: z.string(),
    electoral_key: z.string().nullable().optional(),
  })
  .passthrough()

export const municipalitySearchResponseSchema = z
  .object({
    data: z.array(municipalitySchema).optional(),
  })
  .passthrough()

export const countrySchema = z.object({
  id: z.number().int().positive(),
  alpha3: z.string().length(3),
  name: z.string(),
})

export const countrySearchResponseSchema = z
  .object({ data: z.array(countrySchema).optional() })
  .passthrough()
