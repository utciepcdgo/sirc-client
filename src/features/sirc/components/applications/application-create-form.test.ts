import { describe, expect, it } from 'vitest'

import {
  buildRegistrationScopeGroups,
  registrationActors,
  registrationScopeAssignments,
} from '#/features/sirc/components/applications/application-create-form'
import { sircProcessSchema } from '#/features/sirc/schemas/context.schemas'
import { assignedCandidacySlots } from '#/features/sirc/lib/candidacy-slots'
import { allianceCaptureAccess } from '#/features/sirc/lib/alliance-capture-access'

const process = sircProcessSchema.parse({
  id: 1,
  code: 'PEL-2026',
  name: 'Proceso electoral local',
  status: 'open',
  timezone: 'America/Mexico_City',
  election_date: '2027-06-06',
  registration_opens_at: '2027-03-01T00:00:00-06:00',
  registration_closes_at: '2027-03-15T23:59:59-06:00',
  political_parties: [
    { id: 10, name: 'Partido A', acronym: 'PA', logo_url: '/pa.svg' },
  ],
  independent_applicants: [],
  districts: [
    {
      id: 1,
      number: 1,
      roman_numeral: 'I',
      name: 'Distrito Electoral Local I',
      head_name: 'Durango',
      status: 'active',
    },
    {
      id: 2,
      number: 2,
      roman_numeral: 'II',
      name: 'Distrito Electoral Local II',
      head_name: 'Durango',
      status: 'active',
    },
    ...[10, 11, 12].map((number) => ({
      id: number,
      number,
      roman_numeral: String(number),
      name: `Distrito Electoral Local ${number}`,
      head_name: 'Gómez Palacio',
      status: 'active',
    })),
  ],
  nomination_assignments: [
    {
      id: 1,
      alliance_id: 5,
      alliance_name: 'Juntos Hacemos Historia',
      electoral_contest_id: 20,
      election_name: 'Diputaciones locales',
      political_party_id: 10,
      political_party_name: 'Partido A',
      political_party_acronym: 'PA',
      political_party_logo_url: '/pa.svg',
      registration_modality: 'legislative_district_formula',
      office_type: 'local_deputy',
      electoral_district_id: 1,
      municipality_id: null,
      list_position: null,
      member_role: 'primary',
      district_name: 'Distrito Electoral Local I',
      municipality_name: null,
    },
    {
      id: 2,
      alliance_id: 5,
      alliance_name: 'Juntos Hacemos Historia',
      electoral_contest_id: 20,
      election_name: 'Diputaciones locales',
      political_party_id: 11,
      political_party_name: 'Partido B',
      political_party_acronym: 'PB',
      political_party_logo_url: '/pb.svg',
      registration_modality: 'legislative_district_formula',
      office_type: 'local_deputy',
      electoral_district_id: 1,
      municipality_id: null,
      list_position: null,
      member_role: 'substitute',
      district_name: 'Distrito Electoral Local I',
      municipality_name: null,
    },
    {
      id: 3,
      alliance_id: 5,
      alliance_name: 'Juntos Hacemos Historia',
      electoral_contest_id: 20,
      election_name: 'Diputaciones locales',
      political_party_id: 11,
      political_party_name: 'Partido B',
      political_party_acronym: 'PB',
      political_party_logo_url: '/pb.svg',
      registration_modality: 'legislative_district_formula',
      office_type: 'local_deputy',
      electoral_district_id: 2,
      municipality_id: null,
      list_position: null,
      member_role: 'primary',
      district_name: 'Distrito Electoral Local II',
      municipality_name: null,
    },
    {
      id: 4,
      alliance_id: 5,
      alliance_name: 'Juntos Hacemos Historia',
      electoral_contest_id: 20,
      election_name: 'Diputaciones locales',
      political_party_id: 11,
      political_party_name: 'Partido B',
      political_party_acronym: 'PB',
      political_party_logo_url: '/pb.svg',
      registration_modality: 'legislative_district_formula',
      office_type: 'local_deputy',
      electoral_district_id: 2,
      municipality_id: null,
      list_position: null,
      member_role: 'substitute',
      district_name: 'Distrito Electoral Local II',
      municipality_name: null,
    },
  ],
})

const partyActor = {
  value: 'political_party:10',
  label: 'Partido A',
  type: 'political_party' as const,
  id: 10,
}

const allianceActor = {
  value: 'alliance:5',
  label: 'Juntos Hacemos Historia',
  type: 'alliance' as const,
  id: 5,
}

describe('new application registration scope', () => {
  it('offers only delegated agreements and their siglado, without direct party access', () => {
    const delegated = sircProcessSchema.parse({
      ...process,
      political_parties: [],
      alliance_capture_grants: [
        { alliance_id: 5, political_party_id: 10, can_submit: false },
      ],
      nomination_assignments: [
        ...process.nomination_assignments,
        {
          ...process.nomination_assignments[0],
          id: 100,
          alliance_id: 99,
          alliance_name: 'Otro convenio',
        },
      ],
    })
    expect(registrationActors(delegated).map((actor) => actor.value)).toEqual([
      'alliance:5',
    ])
    expect(
      assignedCandidacySlots(
        delegated,
        [...allianceCaptureAccess(delegated, 5).capturePartyIds],
        5,
      ),
    ).toMatchObject([{ electoralDistrictId: 1, roles: ['primary'] }])

    const [group] = buildRegistrationScopeGroups(
      delegated,
      registrationScopeAssignments(delegated, allianceActor),
      allianceActor,
    )
    expect(
      group.demarcations.map(({ availability }) => availability?.available),
    ).toEqual([true, false, false, false, false])
    expect(registrationActors(process).map((actor) => actor.value)).toContain(
      'political_party:10',
    )
  })
  it('keeps the complete shared formula visible to a participating party', () => {
    const assignments = registrationScopeAssignments(process, partyActor)

    expect([
      ...new Set(
        assignments.map((assignment) => assignment.political_party_id),
      ),
    ]).toEqual([10, 11])
  })

  it('groups both roles into one district card and uses its head locality', () => {
    const [group] = buildRegistrationScopeGroups(
      process,
      process.nomination_assignments,
      allianceActor,
    )
    const [demarcation] = group.demarcations
    const [slot] = demarcation.slots

    expect(group.title).toBe('Diputaciones locales')
    expect(demarcation).toMatchObject({
      kicker: 'Distrito I',
      title: 'Durango',
    })
    expect(slot.primary?.acronym).toBe('PA')
    expect(slot.substitute?.acronym).toBe('PB')
  })

  it('keeps every district visible and enables direct party registration only outside the agreement', () => {
    const groups = buildRegistrationScopeGroups(
      process,
      registrationScopeAssignments(process, partyActor),
      partyActor,
    )
    const districts = groups[0].demarcations

    expect(districts).toHaveLength(5)
    expect(
      districts
        .filter((district) => district.availability?.available)
        .map((district) => district.order),
    ).toEqual([10, 11, 12])
    expect(districts[0].availability).toMatchObject({
      available: false,
      label: 'En convenio',
    })
  })

  it('enables agreement districts only when the accredited party owns a formula position', () => {
    const groups = buildRegistrationScopeGroups(
      process,
      registrationScopeAssignments(process, allianceActor),
      allianceActor,
    )
    const districts = groups[0].demarcations

    expect(
      districts.find((district) => district.order === 1)?.availability,
    ).toMatchObject({ available: true, label: 'Disponible' })
    expect(
      districts.find((district) => district.order === 2)?.availability,
    ).toMatchObject({ available: false, label: 'Otro partido' })
    expect(
      districts.find((district) => district.order === 10)?.availability,
    ).toMatchObject({ available: false, label: 'Fuera del convenio' })
  })
})
