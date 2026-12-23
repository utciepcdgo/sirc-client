import { z } from 'zod'
import { residenceDateInputSchema } from '#/features/sirc/lib/date-only'

export const registrationModalitySchema = z.enum([
  'legislative_district_formula',
  'legislative_proportional_list',
  'municipal_slate',
  'gubernatorial_candidacy',
])

export const candidacyOfficeTypeSchema = z.enum([
  'local_deputy',
  'municipal_president',
  'municipal_syndic',
  'municipal_councilor',
  'governor',
])

export const candidacyMemberRoleSchema = z.enum(['primary', 'substitute'])

const candidateIdentityFieldsSchema = z
  .object({
    electoral_process_id: z.number().int().positive(),
    political_party_id: z.number().int().positive().optional(),
    independent_applicant_id: z.number().int().positive().optional(),
    given_names: z.string().trim().min(1).max(200),
    paternal_surname: z.string().trim().min(1).max(100),
    maternal_surname: z.string().trim().max(100).nullable().optional(),
    birth_date: z.iso.date(),
    birth_country_id: z.number().int().positive(),
    birth_state_name: z.string().trim().max(120).nullable().optional(),
    birth_municipality_name: z.string().trim().max(160).nullable().optional(),
    parity_gender: z.enum(['female', 'male', 'non_binary']),
    curp: z
      .string()
      .trim()
      .regex(/^[A-Z][AEIOU][A-Z]{2}[0-9]{6}[HMX][A-Z]{5}[A-Z0-9][0-9]$/i)
      .transform((value) => value.toUpperCase()),
    elector_key: z
      .string()
      .trim()
      .regex(/^[A-Z0-9]{18}$/i)
      .transform((value) => value.toUpperCase()),
    voter_cic: z
      .string()
      .regex(/^[0-9]{9}$/)
      .nullable()
      .optional(),
    voter_ocr: z
      .string()
      .regex(/^[0-9]{12,13}$/)
      .nullable()
      .optional(),
    voter_section: z
      .string()
      .regex(/^[0-9]{4}$/)
      .nullable()
      .optional(),
    voter_issue_year: z.number().int().min(1991).nullable().optional(),
  })
  .strict()

const candidatePersonCaptureSchema = candidateIdentityFieldsSchema.omit({
  electoral_process_id: true,
  political_party_id: true,
  independent_applicant_id: true,
})

export const candidateIdentityUpdateInputSchema = candidateIdentityFieldsSchema
  .omit({
    electoral_process_id: true,
    political_party_id: true,
    independent_applicant_id: true,
    curp: true,
    elector_key: true,
  })
  .extend({
    application_id: z.number().int().positive(),
    curp: z
      .string()
      .trim()
      .regex(/^[A-Z][AEIOU][A-Z]{2}[0-9]{6}[HMX][A-Z]{5}[A-Z0-9][0-9]$/i)
      .transform((value) => value.toUpperCase())
      .nullable()
      .optional(),
    elector_key: z
      .string()
      .trim()
      .regex(/^[A-Z0-9]{18}$/i)
      .transform((value) => value.toUpperCase())
      .nullable()
      .optional(),
  })
  .strict()

export const candidateIdentitySuggestionSchema = candidatePersonCaptureSchema

export const candidateIdentitySuggestionResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    suggestion: candidateIdentitySuggestionSchema.nullable(),
  }),
})

export const residenceConditionSchema = z.enum([
  'state_native',
  'non_native',
  'migrant',
])

export const applicationFormSchemaParamsSchema = z
  .object({
    processId: z.number().int().positive(),
    electionId: z.number().int().positive(),
    registrationModality: registrationModalitySchema,
    officeType: candidacyOfficeTypeSchema,
    electoralDistrictId: z.number().int().positive().nullable().optional(),
    municipalityId: z.number().int().positive().nullable().optional(),
    allianceId: z.number().int().positive().nullable().optional(),
    listPosition: z.number().int().positive().nullable().optional(),
    memberRole: candidacyMemberRoleSchema,
  })
  .strict()

const applicationFormFieldSchema = z
  .object({
    name: z.string().min(1),
    section: z.string().min(1),
    type: z.enum([
      'text',
      'date',
      'country',
      'select',
      'address',
      'number',
      'boolean',
      'object',
      'document',
    ]),
    required: z.boolean(),
    nullable: z.boolean().optional(),
    max_length: z.number().int().positive().optional(),
    mask: z.string().optional(),
    options: z.array(z.string()).optional(),
  })
  .passthrough()

export const applicationFormSchema = z.object({
  schema_version: z.string(),
  process: z.object({
    id: z.number().int().positive(),
    code: z.string(),
    rules_version: z.string(),
  }),
  context: z.object({
    election_id: z.number().int().positive(),
    election_type: z.string(),
    registration_modality: registrationModalitySchema,
    office_type: candidacyOfficeTypeSchema,
    scope_type: z.enum(['district', 'municipality', 'statewide']),
    election_principle: z.enum([
      'majority_relative',
      'proportional_representation',
    ]),
    member_role: candidacyMemberRoleSchema,
    district_id: z.number().int().positive().nullable(),
    municipality_id: z.number().int().positive().nullable(),
  }),
  sections: z.array(
    z.object({
      id: z.string().min(1),
      order: z.number().int().nonnegative(),
    }),
  ),
  fields: z.array(applicationFormFieldSchema),
  affirmative_action_categories: z.array(
    z.object({
      id: z.number().int().positive(),
      code: z.string(),
      name: z.string(),
      description: z.string().nullable(),
      requires_same_formula_category: z.boolean(),
      requires_gender_detail: z.boolean(),
    }),
  ),
  required_affirmative_action_category_id: z
    .number()
    .int()
    .positive()
    .nullable(),
  genders: z.array(
    z.object({
      id: z.number().int().positive(),
      name: z.string(),
    }),
  ),
  documents: z.object({
    required: z.array(z.string()),
    allowed_types: z.array(z.string()),
    allowed_files: z.record(z.string(), z.array(z.string())),
    max_bytes: z.number().int().positive(),
  }),
})

export const applicationFormSchemaResponseSchema = z.object({
  success: z.literal(true),
  data: applicationFormSchema,
})

export const documentRequirementSchema = z.object({
  type: z.string().min(1),
  label: z.string().min(1),
  description: z.string().nullable(),
  owner_type: z.enum(['application', 'registration', 'member']),
  owner_id: z.number().int().positive(),
  required: z.boolean(),
  requirement: z.enum(['required', 'conditional', 'optional']),
  allowed_files: z.record(z.string(), z.array(z.string())),
  max_bytes: z.number().int().positive(),
})

export const applicationDocumentRequirementsResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    schema_version: z.string(),
    application_id: z.number().int().positive(),
    application: z.array(documentRequirementSchema),
    registrations: z.array(
      z.object({
        registration_id: z.number().int().positive(),
        requirements: z.array(documentRequirementSchema),
        members: z.array(
          z.object({
            member_id: z.number().int().positive(),
            role: candidacyMemberRoleSchema,
            requirements: z.array(documentRequirementSchema),
          }),
        ),
      }),
    ),
  }),
})

const candidateAffirmativeActionInputSchema = z
  .object({
    affirmative_action_category_id: z.number().int().positive(),
    gender_id: z.number().int().positive().nullable().optional(),
    evidence_document_id: z.number().int().positive().nullable().optional(),
  })
  .strict()

const candidacyMemberDetailsInputSchema = z
  .object({
    occupation: z.string().max(180).nullable().optional(),
    residence_condition: residenceConditionSchema.nullable().optional(),
    address_street: z.string().max(160).nullable().optional(),
    address_exterior_number: z.string().max(30).nullable().optional(),
    address_interior_number: z.string().max(30).nullable().optional(),
    address_neighborhood: z.string().max(160).nullable().optional(),
    address_postal_code: z.string().max(10).nullable().optional(),
    address_municipality_id: z.number().int().positive().nullable().optional(),
    address_municipality_name: z.string().max(160).nullable().optional(),
    address_state_name: z.string().max(120).nullable().optional(),
    address_country_code: z.string().length(2).nullable().optional(),
    residence_started_on: residenceDateInputSchema,
    declared_residence_years: z.number().min(0).max(150).nullable().optional(),
    ballot_nickname: z.string().max(100).nullable().optional(),
    ballot_photo_document_id: z.number().int().positive().nullable().optional(),
    statutory_selection_declared: z.boolean().optional(),
    rights_in_full_force_declared: z.boolean().optional(),
    eligibility_declarations: z
      .record(z.string(), z.unknown())
      .nullable()
      .optional(),
  })
  .strict()

const candidacyMemberInputSchema = z
  .object({
    id: z.number().int().positive().optional(),
    candidate_person_id: z.number().int().positive().optional(),
    person: candidatePersonCaptureSchema.optional(),
    role: candidacyMemberRoleSchema,
    seeks_consecutive_election: z.boolean().optional(),
    previous_election_data: z
      .record(z.string(), z.unknown())
      .nullable()
      .optional(),
    affirmative_actions: z
      .array(candidateAffirmativeActionInputSchema)
      .optional(),
    details: candidacyMemberDetailsInputSchema.optional(),
  })
  .refine(
    (value) =>
      Number(value.candidate_person_id !== undefined) +
        Number(value.person !== undefined) ===
      1,
    {
      message:
        'Faltan los datos de la persona o la selección de una persona registrada.',
      path: ['person'],
    },
  )
  .strict()

const candidacyRegistrationInputSchema = z
  .object({
    id: z.number().int().positive().optional(),
    election_id: z.number().int().positive(),
    registration_modality: registrationModalitySchema,
    office_type: candidacyOfficeTypeSchema,
    electoral_district_id: z.number().int().positive().nullable().optional(),
    municipality_id: z.number().int().positive().nullable().optional(),
    sponsoring_party_id: z.number().int().positive().nullable().optional(),
    proportional_list_id: z.number().int().positive().nullable().optional(),
    list_position: z.number().int().min(1).max(255).nullable().optional(),
    claimed_affirmative_action_category_id: z
      .number()
      .int()
      .positive()
      .nullable()
      .optional(),
    members: z.array(candidacyMemberInputSchema).max(20).optional(),
  })
  .strict()

export const applicationDraftUpdateSchema = z
  .object({
    lock_version: z.number().int().min(1),
    registrations: z
      .array(candidacyRegistrationInputSchema)
      .max(100)
      .optional(),
    remove_registration_ids: z
      .array(z.number().int().positive())
      .max(100)
      .optional(),
    remove_member_ids: z.array(z.number().int().positive()).max(200).optional(),
  })
  .strict()
