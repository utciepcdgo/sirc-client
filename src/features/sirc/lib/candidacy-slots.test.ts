import { describe, expect, it } from 'vitest'

import { prevalidationIssueMessage } from '#/features/sirc/lib/application-prevalidation'
import {
  allianceAssignmentsForParty,
  allianceAssignmentsForSlot,
  assignedCandidacySlots,
  candidacyContextLabel,
  registrationOccupiesSlot,
  registrationActorLabel,
  registrationRoleAccess,
  registrationTerritory,
  slotCoveredByAlliance,
} from '#/features/sirc/lib/candidacy-slots'
import { applicationDraftSchema } from '#/features/sirc/schemas/application.schemas'
import { sircProcessSchema } from '#/features/sirc/schemas/context.schemas'

describe('contexto de la postulación', () => {
  it('no repite el cargo de diputación cuando el distrito ya lo identifica', () => {
    expect(candidacyContextLabel('local_deputy', 'majority_relative', true, null)).toBeUndefined()
  })

  it('mantiene la posición de lista y los cargos municipales', () => {
    expect(candidacyContextLabel('local_deputy', 'proportional_representation', false, 2)).toBe('Representación proporcional, posición 2')
    expect(candidacyContextLabel('municipal_syndic', 'majority_relative', false, null)).toBe('Sindicatura')
  })
})

const process = sircProcessSchema.parse({
  id: 7,
  code: 'PEL-2026-2027',
  name: 'Proceso electoral local 2026-2027',
  status: 'registration_open',
  timezone: 'America/Mexico_City',
  election_date: '2027-06-06',
  registration_opens_at: '2027-03-01T00:00:00-06:00',
  registration_closes_at: '2027-03-15T23:59:59-06:00',
  political_parties: [
    { id: 3, name: 'Partido A', acronym: 'PA', logo_url: null },
  ],
  independent_applicants: [],
  districts: [],
  nomination_assignments: [
    {
      id: 1,
      alliance_id: 9,
      alliance_name: 'Coalición de prueba',
      electoral_contest_id: 12,
      election_name: 'Diputaciones locales',
      political_party_id: 3,
      political_party_name: 'Partido A',
      registration_modality: 'legislative_district_formula',
      office_type: 'local_deputy',
      electoral_district_id: 4,
      municipality_id: null,
      list_position: null,
      member_role: 'primary',
      district_name: 'Distrito IV · Durango',
      municipality_name: null,
    },
    {
      id: 2,
      alliance_id: 9,
      alliance_name: 'Coalición de prueba',
      electoral_contest_id: 12,
      election_name: 'Diputaciones locales',
      political_party_id: 3,
      political_party_name: 'Partido A',
      registration_modality: 'legislative_district_formula',
      office_type: 'local_deputy',
      electoral_district_id: 4,
      municipality_id: null,
      list_position: null,
      member_role: 'substitute',
      district_name: 'Distrito IV · Durango',
      municipality_name: null,
    },
    {
      id: 3,
      alliance_id: 9,
      alliance_name: 'Coalición de prueba',
      electoral_contest_id: 12,
      election_name: 'Diputaciones locales',
      political_party_id: 5,
      political_party_name: 'Partido B',
      registration_modality: 'legislative_district_formula',
      office_type: 'local_deputy',
      electoral_district_id: 5,
      municipality_id: null,
      list_position: null,
      member_role: 'primary',
      district_name: 'Distrito V · Durango',
      municipality_name: null,
    },
    {
      id: 4,
      alliance_id: 9,
      alliance_name: 'Coalición de prueba',
      electoral_contest_id: 12,
      election_name: 'Diputaciones locales',
      political_party_id: 3,
      political_party_name: 'Partido A',
      registration_modality: 'legislative_district_formula',
      office_type: 'local_deputy',
      electoral_district_id: 6,
      municipality_id: null,
      list_position: null,
      member_role: 'primary',
      district_name: 'Distrito VI · Durango',
      municipality_name: null,
    },
    {
      id: 5,
      alliance_id: 9,
      alliance_name: 'Coalición de prueba',
      electoral_contest_id: 12,
      election_name: 'Diputaciones locales',
      political_party_id: 5,
      political_party_name: 'Partido B',
      registration_modality: 'legislative_district_formula',
      office_type: 'local_deputy',
      electoral_district_id: 6,
      municipality_id: null,
      list_position: null,
      member_role: 'substitute',
      district_name: 'Distrito VI · Durango',
      municipality_name: null,
    },
  ],
})

const application = applicationDraftSchema.parse({
  id: 41,
  electoral_process_id: 7,
  political_party_id: 3,
  alliance_id: null,
  independent_applicant_id: null,
  channel: 'online',
  status: 'draft',
  lock_version: 2,
  created_by_user_id: 10,
  created_at: '2026-08-03T12:00:00.000000Z',
  updated_at: '2026-08-03T12:01:00.000000Z',
  documents: [],
  registrations: [
    {
      id: 80,
      electoral_contest_id: 12,
      registration_modality: 'legislative_district_formula',
      office_type: 'local_deputy',
      election_principle: 'majority_relative',
      scope_type: 'district',
      electoral_district_id: 4,
      municipality_id: null,
      competent_authority_type: 'municipal_council',
      competent_municipality_id: 5,
      alliance_id: 9,
      sponsoring_party_id: 3,
      list_position: null,
      status: 'draft',
      registration_type: 'ordinary',
      contest: {
        id: 12,
        code: 'DIP-MR',
        name: 'Diputaciones locales',
        type: 'legislative',
      },
      sponsoring_party: {
        id: 3,
        name: 'Partido A',
        acronym: 'PA',
      },
      alliance: {
        id: 9,
        name: 'Coalición de prueba',
        acronym: null,
        type: 'partial_coalition',
        emblem_url: null,
      },
      documents: [],
      members: [],
    },
  ],
})

describe('mensajes de revisión previa', () => {
  const issue = {
    code: 'REQUIRED_DOCUMENT_MISSING',
    message: 'Falta el acta de nacimiento.',
  }

  it('distingue distritos y caracteres mediante el ID de cada registro', () => {
    const registrations = [
      { ...application.registrations[0], id: 92, electoral_district_id: 5 },
      application.registrations[0],
    ]

    expect(
      prevalidationIssueMessage(
        { ...issue, path: 'registrations.80.members.primary.documents.birth' },
        registrations,
        process,
      ),
    ).toBe('Distrito IV · Durango · Propietaria: Falta el acta de nacimiento.')
    expect(
      prevalidationIssueMessage(
        { ...issue, path: 'registrations.92.members.substitute.documents.birth' },
        registrations,
        process,
      ),
    ).toBe('Distrito V · Durango · Suplente: Falta el acta de nacimiento.')
  })

  it('identifica la posición de representación proporcional, sin asignar distrito', () => {
    const registration = {
      ...application.registrations[0],
      election_principle: 'proportional_representation',
      electoral_district_id: null,
      list_position: 2,
    }

    expect(
      prevalidationIssueMessage(
        { ...issue, path: 'registrations.80.members.primary.documents.birth' },
        [registration],
        process,
      ),
    ).toBe(
      'Representación proporcional, posición 2 · Propietaria: Falta el acta de nacimiento.',
    )
  })

  it('conserva sin distrito los avisos generales de la solicitud', () => {
    expect(
      prevalidationIssueMessage(
        { ...issue, path: 'documents.signed_registration_request' },
        application.registrations,
        process,
      ),
    ).toBe(issue.message)
  })
})

describe('candidacy slots', () => {
  it('limita la captura de una sustitución al carácter seleccionado', () => {
    const registration = {
      ...application.registrations[0],
      registration_type: 'substitution',
      substitution_target_role: 'substitute' as const,
    }

    expect(registrationRoleAccess(application, registration, process).map(({ role }) => role)).toEqual(['substitute'])
  })

  it('identifies the electoral district with its number and name', () => {
    const districtProcess = sircProcessSchema.parse({
      ...process,
      districts: [
        {
          id: 4,
          number: 4,
          roman_numeral: 'IV',
          name: 'Victoria de Durango',
          head_name: 'Durango',
          status: 'active',
        },
      ],
    })

    expect(
      registrationTerritory(application.registrations[0], districtProcess),
    ).toEqual({
      kind: 'district',
      label: 'Distrito IV · Victoria de Durango',
      headName: 'Durango',
      mark: 'IV',
      markLabel: 'Distrito',
    })
  })

  it('identifies a municipal registration and preserves an id fallback', () => {
    const registration = applicationDraftSchema.parse({
      ...application,
      registrations: [
        {
          ...application.registrations[0],
          electoral_district_id: null,
          municipality_id: 35,
          registration_modality: 'municipal_slate',
          office_type: 'municipal_president',
          scope_type: 'municipality',
          contest: {
            id: 13,
            code: 'AYUN',
            name: 'Ayuntamientos',
            type: 'municipal',
          },
        },
      ],
    }).registrations[0]

    expect(registrationTerritory(registration, process)).toEqual({
      kind: 'municipality',
      label: 'Municipio 35',
      headName: null,
      mark: 'N.º 35',
      markLabel: 'Municipio',
    })
    expect(
      registrationTerritory(registration, process, [
        { id: 35, name: 'Tlahualilo', electoral_key: '035' },
      ]),
    ).toEqual({
      kind: 'municipality',
      label: 'Municipio de Tlahualilo',
      headName: null,
      mark: 'Tlahualilo',
      markLabel: 'Municipio',
    })
  })

  it('labels the registration actor without repeating the contest', () => {
    expect(registrationActorLabel(application, process)).toBe('Partido A')

    const commonApplication = applicationDraftSchema.parse({
      ...application,
      political_party_id: null,
      alliance_id: 9,
      alliance: {
        id: 9,
        name: 'Juntos por Durango',
        acronym: null,
        type: 'common_candidacy',
        emblem_url: null,
      },
    })

    expect(registrationActorLabel(commonApplication, process)).toBe(
      'Candidatura común Juntos por Durango',
    )
  })

  it('groups the primary and substitute assignments into one formula slot', () => {
    const slots = assignedCandidacySlots(process, 3)

    expect(slots).toHaveLength(2)
    expect(slots[0]?.roles).toEqual(['primary', 'substitute'])
  })

  it('detects when the application already contains the assigned formula', () => {
    const [slot] = assignedCandidacySlots(process, 3)

    expect(registrationOccupiesSlot(application.registrations[0], slot)).toBe(
      true,
    )
  })

  it('recognizes coverage assigned to another member of the same alliance', () => {
    const assignments = allianceAssignmentsForParty(process, 3)

    expect(assignments).toHaveLength(5)
    expect(
      slotCoveredByAlliance(assignments, {
        electoral_contest_id: 12,
        registration_modality: 'legislative_district_formula',
        office_type: 'local_deputy',
        electoral_district_id: 5,
        municipality_id: null,
        list_position: null,
      }),
    ).toBe(true)
    expect(
      slotCoveredByAlliance(assignments, {
        electoral_contest_id: 12,
        registration_modality: 'legislative_district_formula',
        office_type: 'local_deputy',
        electoral_district_id: 7,
        municipality_id: null,
        list_position: null,
      }),
    ).toBe(false)

    expect(
      allianceAssignmentsForSlot(assignments, {
        electoral_contest_id: 12,
        registration_modality: 'legislative_district_formula',
        office_type: 'local_deputy',
        electoral_district_id: 4,
        municipality_id: null,
        list_position: null,
      }).map((assignment) => assignment.member_role),
    ).toEqual(['primary', 'substitute'])
  })

  it('allows capture only for the role assigned to the application party', () => {
    const splitApplication = applicationDraftSchema.parse({
      ...application,
      registrations: [
        {
          ...application.registrations[0],
          id: 81,
          electoral_district_id: 6,
        },
      ],
    })

    expect(
      registrationRoleAccess(
        splitApplication,
        splitApplication.registrations[0],
        process,
      ),
    ).toEqual([
      {
        role: 'primary',
        canCapture: true,
        assignedPartyId: 3,
        assignedPartyName: 'Partido A',
      },
      {
        role: 'substitute',
        canCapture: false,
        assignedPartyId: 5,
        assignedPartyName: 'Partido B',
      },
    ])
  })

  it('shares the formula but enables only roles assigned to the current party', () => {
    const sharedApplication = applicationDraftSchema.parse({
      ...application,
      political_party_id: null,
      alliance_id: 9,
      alliance: {
        id: 9,
        name: 'Coalición de prueba',
        acronym: null,
        type: 'partial_coalition',
        emblem_url: null,
      },
      registrations: [
        {
          ...application.registrations[0],
          id: 82,
          electoral_district_id: 6,
        },
      ],
    })

    expect(
      registrationRoleAccess(
        sharedApplication,
        sharedApplication.registrations[0],
        process,
      ),
    ).toEqual([
      {
        role: 'primary',
        canCapture: true,
        assignedPartyId: 3,
        assignedPartyName: 'Partido A',
      },
      {
        role: 'substitute',
        canCapture: false,
        assignedPartyId: 5,
        assignedPartyName: 'Partido B',
      },
    ])
  })
})
