import { z } from 'zod'

import { normalizeDateOnly } from '#/features/sirc/lib/date-only'

export const sircPoliticalPartySchema = z.object({
  id: z.number(),
  name: z.string(),
  acronym: z.string().nullable().optional(),
  logo_url: z.string().nullable().optional(),
})

export const sircDistrictSchema = z.object({
  id: z.number(),
  number: z.number(),
  roman_numeral: z.string().nullable().optional(),
  name: z.string(),
  head_name: z.string().nullable().optional(),
  head_municipality_id: z.number().nullable().optional(),
  status: z.string(),
})

export const sircIndependentApplicantSchema = z.object({
  id: z.number(),
  applicant_name: z.string(),
  authorization_status: z.string(),
  electoral_district_id: z.number().nullable().optional(),
  municipality_id: z.number().nullable().optional(),
})

export const sircNominationAssignmentSchema = z.object({
  id: z.number(),
  alliance_id: z.number(),
  alliance_name: z.string(),
  alliance_party_ids: z.array(z.number()).optional(),
  electoral_contest_id: z.number(),
  election_name: z.string(),
  political_party_id: z.number(),
  political_party_name: z.string(),
  political_party_acronym: z.string().nullable().optional(),
  political_party_logo_url: z.string().nullable().optional(),
  registration_modality: z.enum([
    'legislative_district_formula',
    'legislative_proportional_list',
    'municipal_slate',
    'gubernatorial_candidacy',
  ]),
  office_type: z.enum([
    'local_deputy',
    'municipal_president',
    'municipal_syndic',
    'municipal_councilor',
    'governor',
  ]),
  electoral_district_id: z.number().nullable(),
  municipality_id: z.number().nullable(),
  list_position: z.number().nullable(),
  member_role: z.enum(['primary', 'substitute']),
  district_name: z.string().nullable(),
  municipality_name: z.string().nullable(),
})

const sircCommonCandidacySchema = z.object({
  id: z.number(),
  name: z.string(),
  acronym: z.string().nullable(),
  emblem_url: z.string().nullable(),
})

export const sircProcessSchema = z.object({
  id: z.number(),
  code: z.string(),
  name: z.string(),
  status: z.string(),
  timezone: z.string(),
  election_date: z.string().transform(normalizeDateOnly),
  registration_opens_at: z.string(),
  registration_closes_at: z.string(),
  political_parties: z.array(sircPoliticalPartySchema),
  independent_applicants: z.array(sircIndependentApplicantSchema),
  districts: z.array(sircDistrictSchema),
  common_candidacies: z.array(sircCommonCandidacySchema).optional(),
  nomination_assignments: z.array(sircNominationAssignmentSchema).default([]),
  alliance_capture_grants: z
    .array(
      z.object({
        alliance_id: z.number(),
        political_party_id: z.number(),
        can_submit: z.boolean(),
      }),
    )
    .optional(),
  proportional_list_default_formulas: z.number().int().positive().optional(),
  proportional_lists: z
    .array(
      z.object({
        political_party_id: z.number(),
        electoral_contest_id: z.number(),
        expected_formulas: z.number().int().positive(),
      }),
    )
    .optional(),
})

export const sircAssignmentSchema = z.object({
  id: z.number(),
  electoral_process_id: z.number(),
  scope_type: z.string(),
  political_party_id: z.number().nullable().optional(),
  independent_applicant_id: z.number().nullable().optional(),
  electoral_district_id: z.number().nullable().optional(),
  municipality_id: z.number().nullable().optional(),
  responsibility_role: z.string(),
  active_from: z.string().nullable().optional(),
  active_until: z.string().nullable().optional(),
})

export const sircContextResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    assignments: z.array(sircAssignmentSchema),
    processes: z.array(sircProcessSchema),
  }),
})
