import { z } from 'zod'

const dossierDocumentSchema = z.object({
  id: z.number().int().positive(),
  type: z.string(),
  name: z.string(),
  label: z.string().nullish(),
  mime_type: z.string(),
  size_bytes: z.number().int().nonnegative(),
  sha256: z.string().nullable(),
  status: z.string(),
  scan_status: z.string(),
  verification_status: z.string(),
  verification_notes: z.string().nullable(),
})

const requirementResponseSchema = z.object({
  id: z.number().int().positive(),
  version: z.number().int().positive(),
  response: z.string(),
  status: z.enum(['submitted', 'accepted', 'rejected']),
  submitted_at: z.string(),
  submitted_by_name: z.string().nullable(),
  reviewed_at: z.string().nullable(),
  reviewed_by_name: z.string().nullable(),
  review_notes: z.string().nullable(),
  documents: z.array(dossierDocumentSchema),
})

const registrationRequirementSchema = z.object({
  id: z.number().int().positive(),
  sequence: z.number().int().positive(),
  instance: z.enum(['first', 'second']),
  subject: z.string(),
  reason: z.string(),
  member_ids: z.array(z.number().int().positive()).nullable().optional(),
  historical_only: z.boolean().optional(),
  legal_basis: z.array(z.record(z.string(), z.unknown())),
  unmet_rule_codes: z.array(z.string()),
  status: z.enum([
    'draft',
    'notified',
    'responded',
    'accepted',
    'rejected',
    'expired',
    'cancelled',
  ]),
  response_due_at: z.string(),
  issued_at: z.string(),
  issued_by_name: z.string().nullable(),
  resolved_at: z.string().nullable(),
  resolved_by_name: z.string().nullable(),
  can_respond: z.boolean(),
  responses: z.array(requirementResponseSchema),
})

const timelineEntrySchema = z.object({
  id: z.string(),
  type: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  occurred_at: z.string(),
  performed_by_name: z.string().nullable(),
  metadata: z.record(z.string(), z.unknown()),
})

export const substitutionCauseSchema = z.enum([
  'during_registration',
  'data_correction',
  'renunciation',
  'death',
  'incapacity',
  'disqualification',
  'other_legal_cause',
])

const substitutionMemberSchema = z.object({
  id: z.number().int().positive(),
  role: z.enum(['primary', 'substitute']),
  name: z.string(),
})

const substitutionSummarySchema = z.object({
  id: z.number().int().positive(),
  cause: substitutionCauseSchema,
  reason: z.string(),
  status: z.enum(['pending', 'approved', 'rejected', 'cancelled']),
  original_registration_id: z.number().int().positive(),
  original_member_id: z.number().int().positive().nullish(),
  original_member: substitutionMemberSchema.nullish(),
  original_application_id: z.number().int().positive(),
  origin_registration_id: z.number().int().positive().optional(),
  origin_application_id: z.number().int().positive().optional(),
  replacement_registration_id: z.number().int().positive(),
  replacement_application_id: z.number().int().positive(),
  replacement_channel: z.enum(['online', 'physical']).optional(),
  replacement_folio: z.string().nullish(),
  replacement_name: z.string().nullish(),
  requested_at: z.string(),
  resolved_at: z.string().nullable(),
})

export const registrationDossierSchema = z.object({
  registration: z.object({
    id: z.number().int().positive(),
    status: z.string(),
    registration_type: z.string(),
    supersedes_registration_id: z
      .number()
      .int()
      .positive()
      .nullable()
      .default(null),
    alliance_id: z.number().nullable(),
    sponsoring_party_id: z.number().nullable(),
    claimed_affirmative_action_category_id: z.number().nullable(),
    resolution_number: z.string().nullable(),
    resolved_at: z.string().nullable(),
  }),
  capabilities: z.object({
    can_view_internal_review: z.boolean(),
    can_respond_to_requirements: z.boolean(),
    can_start_substitution: z.boolean().default(false),
    substitution_unavailable_reason: z.string().nullable().default(null),
    allowed_substitution_causes: z.array(substitutionCauseSchema).default([]),
    substitution_members: z.array(substitutionMemberSchema).default([]),
    compatible_substitution_drafts: z
      .array(
        z.object({
          id: z.number().int().positive(),
          registrations_count: z.number().int().nonnegative(),
          updated_at: z.string(),
        }),
      )
      .default([]),
    correction_members: z.array(substitutionMemberSchema).default([]),
    compatible_correction_drafts: z
      .array(
        z.object({
          id: z.number().int().positive(),
          registrations_count: z.number().int().nonnegative(),
          updated_at: z.string(),
        }),
      )
      .default([]),
  }),
  application: z.object({
    id: z.number().int().positive(),
    folio: z.string().nullable(),
    status: z.string(),
    electoral_process_id: z.number().int().positive(),
    political_party_id: z.number().nullable(),
    alliance_id: z.number().nullable(),
    independent_applicant_id: z.number().nullable(),
    submitted_at: z.string().nullable(),
    payload_hash: z.string().nullable(),
  }),
  registration_subject: z.object({
    type: z.enum([
      'political_party',
      'coalition',
      'common_candidacy',
      'independent_candidacy',
    ]),
    name: z.string(),
    emblem_url: z.string().nullable().optional(),
  }),
  political_party: z
    .object({
      id: z.number(),
      name: z.string(),
      acronym: z.string().nullable(),
    })
    .nullable(),
  alliance: z
    .object({
      id: z.number(),
      name: z.string(),
      acronym: z.string().nullable(),
      type: z.string(),
      emblem_url: z.string().nullable(),
    })
    .nullable(),
  election: z.object({
    id: z.number(),
    code: z.string(),
    type: z.string(),
    name: z.string(),
    registration_modality: z.string(),
    office_type: z.string(),
    election_principle: z.string(),
    scope_type: z.string(),
    electoral_district_id: z.number().nullable(),
    municipality_id: z.number().nullable(),
    list_position: z.number().nullable(),
  }),
  territory: z.object({
    district: z
      .object({
        id: z.number(),
        number: z.number(),
        roman_numeral: z.string().nullable(),
        name: z.string(),
        head_name: z.string().nullable(),
      })
      .nullable(),
    municipality: z.object({ id: z.number(), name: z.string() }).nullable(),
  }),
  substitution: substitutionSummarySchema.nullable().default(null),
  substitution_history: z.array(substitutionSummarySchema).default([]),
  submitted_snapshot: z
    .object({
      members: z.array(
        z.object({
          id: z.number(),
          person: z
            .object({
              full_name: z.string().nullish(),
              birth_date: z.string().nullish(),
              parity_gender: z.string().nullish(),
              birth_country: z.object({ name: z.string() }).nullish(),
              birth_state_name: z.string().nullish(),
              birth_municipality_name: z.string().nullish(),
              voter_section: z.string().nullish(),
              voter_issue_year: z.number().nullish(),
            })
            .nullish(),
          details: z.record(z.string(), z.unknown()).nullish(),
        }),
      ),
    })
    .nullish()
    .catch(null),
  members: z.array(
    z.object({
      id: z.number().int().positive(),
      is_substituted: z.boolean().optional(),
      role: z.enum(['primary', 'substitute']),
      origin_political_party: z
        .object({
          id: z.number(),
          name: z.string(),
          acronym: z.string().nullable(),
        })
        .nullable(),
      seeks_consecutive_election: z.boolean(),
      person: z.object({
        id: z.number(),
        full_name: z.string(),
        birth_date: z.string(),
        parity_gender: z.string(),
      }),
      details: z.record(z.string(), z.unknown()).nullable(),
      documents: z.array(dossierDocumentSchema),
      affirmative_actions: z.array(
        z.object({
          id: z.number(),
          category_id: z.number(),
          category_name: z.string().nullable(),
          declaration_status: z.string(),
          verification_status: z.string(),
          verification_notes: z.string().nullable(),
          evidence_document_id: z.number().nullable(),
        }),
      ),
    }),
  ),
  application_documents: z.array(dossierDocumentSchema),
  registration_documents: z.array(dossierDocumentSchema),
  requirements: z.array(registrationRequirementSchema),
  timeline: z.array(timelineEntrySchema),
})

export const registrationDossierResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({ dossier: registrationDossierSchema }),
})

export const requirementResponseMutationSchema = z.object({
  success: z.literal(true),
  data: z.object({
    response: requirementResponseSchema,
  }),
})

export const candidacySubstitutionMutationSchema = z.object({
  success: z.literal(true),
  data: z.object({
    substitution: z.object({
      id: z.number().int().positive(),
      status: z.literal('pending'),
      cause: substitutionCauseSchema,
      original_registration_id: z.number().int().positive(),
      original_member_id: z.number().int().positive().nullish(),
      replacement_registration_id: z.number().int().positive(),
      replacement_application_id: z.number().int().positive(),
      requested_at: z.string(),
    }),
  }),
})
