import { describe, expect, it } from 'vitest'
import { commonRegistrationActor, registrationActor } from './registration-actor'
import { sircProcessSchema } from '#/features/sirc/schemas/context.schemas'

const process = sircProcessSchema.parse({
  id: 1,
  code: 'PEL',
  name: 'Proceso de prueba',
  status: 'configured',
  timezone: 'America/Mexico_City',
  election_date: '2027-06-06',
  registration_opens_at: '2027-03-17',
  registration_closes_at: '2027-03-30',
  political_parties: [
    {
      id: 1,
      name: 'Partido Uno',
      acronym: 'PU',
      logo_url: 'https://api.example/storage/uno.png',
    },
  ],
  independent_applicants: [
    {
      id: 2,
      applicant_name: 'Persona independiente',
      authorization_status: 'authorized',
    },
  ],
  districts: [],
  nomination_assignments: [1, 1, 3].map((id, index) => ({
    id: index + 1,
    alliance_id: 5,
    alliance_name: 'Convenio de prueba',
    electoral_contest_id: 1,
    election_name: 'Diputaciones',
    political_party_id: id,
    political_party_name: `Partido ${id}`,
    political_party_logo_url: `https://api.example/storage/${id}.png`,
    registration_modality: 'legislative_district_formula',
    office_type: 'local_deputy',
    electoral_district_id: 1,
    municipality_id: null,
    list_position: null,
    member_role: 'primary',
    district_name: 'Distrito I',
    municipality_name: null,
  })),
})

describe('registration actor emblems', () => {
  const common = {
    id: 5,
    name: 'Candidatura de prueba',
    acronym: 'CP',
    type: 'common_candidacy' as const,
    emblem_url: 'https://api.example/storage/convenio.png',
  }
  const commonApplication = {
    electoral_process_id: 1,
    political_party_id: null,
    alliance_id: 5,
    independent_applicant_id: null,
  }

  it('identifica la candidatura común en el selector aunque sólo se tenga el contexto', () => {
    const context = sircProcessSchema.parse({
      ...process,
      common_candidacies: [common],
    })

    expect(registrationActor(commonApplication, context)).toMatchObject({
      name: common.name,
      type: 'Candidatura común',
      jointEmblem: { logoUrl: common.emblem_url },
      parties: [],
    })
    expect(context.nomination_assignments[0].political_party_logo_url).toBe(
      'https://api.example/storage/1.png',
    )
  })

  it('usa el emblema de la solicitud aunque el convenio no aparezca en el contexto', () => {
    const application = { ...commonApplication, alliance: common }

    expect(commonRegistrationActor([application], [])?.jointEmblem?.logoUrl).toBe(
      common.emblem_url,
    )
  })

  it('no sustituye un emblema conjunto faltante por los logos de los partidos', () => {
    const actor = registrationActor(
      { ...commonApplication, alliance: { ...common, emblem_url: null } },
      process,
    )
    expect(actor.jointEmblem).toEqual({ acronym: 'CP', logoUrl: null })
    expect(actor.parties).toEqual([])
  })

  it('consolida un sujeto común, pero distingue coaliciones y procesos', () => {
    const party = {
      electoral_process_id: 1,
      political_party_id: 1,
      alliance_id: null,
      independent_applicant_id: null,
    }
    const coalition = { ...party, political_party_id: null, alliance_id: 5 }
    expect(commonRegistrationActor([party, party], [process])?.name).toBe('Partido Uno')
    expect(commonRegistrationActor([party, coalition], [process])).toBeUndefined()
    expect(commonRegistrationActor([party, { ...party, electoral_process_id: 2 }], [process])).toBeUndefined()
  })

  it('uses the registered party name and emblem without replacing them with initials', () => {
    const actor = registrationActor(
      {
        political_party_id: 1,
        alliance_id: null,
        independent_applicant_id: null,
      },
      process,
    )
    expect(actor.name).toBe('Partido Uno')
    expect(actor.parties[0].logoUrl).toBe('https://api.example/storage/uno.png')
  })

  it('lists each known alliance party once, without including unrelated assignments', () => {
    const actor = registrationActor(
      {
        political_party_id: null,
        alliance_id: 5,
        independent_applicant_id: null,
      },
      process,
    )
    expect(actor.name).toBe('Convenio de prueba')
    expect(actor.parties.map((party) => party.id)).toEqual([1, 3])
    expect(actor.jointEmblem).toBeUndefined()
    expect(
      registrationActor(
        {
          political_party_id: null,
          alliance_id: 6,
          independent_applicant_id: null,
        },
        process,
      ).parties,
    ).toEqual([])
  })

  it('does not assign party emblems to an independent candidacy', () => {
    const actor = registrationActor(
      {
        political_party_id: null,
        alliance_id: null,
        independent_applicant_id: 2,
      },
      process,
    )
    expect(actor.name).toBe('Persona independiente')
    expect(actor.parties).toEqual([])
  })

  it('handles unavailable context without inventing a party emblem', () => {
    expect(
      registrationActor({
        political_party_id: 50,
        alliance_id: null,
        independent_applicant_id: null,
      }).parties,
    ).toEqual([])
  })
})
