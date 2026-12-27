import { describe, expect, it } from 'vitest'

import {
  captureProgress,
  lowestCaptureState,
  registrationCapture,
} from '#/features/sirc/lib/candidacy-capture'
import { candidacyMatcher } from '#/features/sirc/lib/candidacy-search'
import { draftTask } from '#/features/sirc/lib/draft-task'
import { applicationDraftSchema } from '#/features/sirc/schemas/application.schemas'
import { sircProcessSchema } from '#/features/sirc/schemas/context.schemas'

const user = { roles: [], permissions: ['sirc-access'] }

const process = sircProcessSchema.parse({
  id: 1,
  code: 'PEL',
  name: 'Proceso de prueba',
  status: 'open',
  timezone: 'America/Mexico_City',
  election_date: '2027-06-06',
  registration_opens_at: '2027-03-17T00:00:00-06:00',
  registration_closes_at: '2027-03-30T23:59:59-06:00',
  political_parties: [{ id: 1, name: 'Partido de prueba' }],
  independent_applicants: [],
  districts: [
    [1, 'I', 'Durango'],
    [2, 'II', 'Gómez Palacio'],
    [4, 'IV', 'Durango'],
  ].map(([number, roman, head]) => ({
    id: Number(number) + 100,
    number,
    roman_numeral: roman,
    name: `Distrito ${roman}`,
    head_name: head,
    status: 'active',
  })),
})

type Role = 'primary' | 'substitute'

const details = {
  occupation: 'DOCENTE',
  address_street: 'CALLE',
  address_exterior_number: '1',
  address_neighborhood: 'CENTRO',
  address_municipality_name: 'DURANGO',
  address_state_name: 'DURANGO',
  residence_started_on: '2000-01-01',
}

function member(role: Role, complete: boolean, name = 'PERSONA DE PRUEBA') {
  return {
    id: role === 'primary' ? 1 : 2,
    role,
    candidate_person_id: 1,
    alliance_nomination_assignment_id: null,
    seeks_consecutive_election: false,
    person: {
      id: 1,
      full_name: name,
      given_names: name,
      paternal_surname: '',
      maternal_surname: null,
      birth_date: '1990-01-01',
      birth_country_id: null,
      birth_state_name: null,
      birth_municipality_name: null,
      parity_gender: 'female',
    },
    nomination_assignment: null,
    details: complete ? details : { ...details, address_street: null },
    documents: [],
    affirmative_actions: [],
  }
}

function draft(
  registrations: Array<{
    district: number
    members: Array<ReturnType<typeof member>>
  }>,
) {
  return applicationDraftSchema.parse({
    id: 42,
    electoral_process_id: 1,
    political_party_id: 1,
    alliance_id: null,
    independent_applicant_id: null,
    channel: 'online',
    status: 'draft',
    lock_version: 1,
    created_by_user_id: 1,
    created_at: '2027-03-17T09:00:00Z',
    updated_at: '2027-03-17T09:00:00Z',
    documents: [],
    registrations: registrations.map(({ district, members }) => ({
      id: district,
      electoral_contest_id: 1,
      registration_modality: 'legislative_district_formula',
      office_type: 'local_deputy',
      election_principle: 'majority_relative',
      scope_type: 'district',
      electoral_district_id: district + 100,
      municipality_id: null,
      competent_authority_type: 'general_council',
      competent_municipality_id: null,
      alliance_id: null,
      sponsoring_party_id: 1,
      list_position: null,
      status: 'draft',
      registration_type: 'ordinary',
      contest: {
        id: 1,
        code: 'DIP',
        name: 'Diputaciones',
        type: 'legislative',
      },
      sponsoring_party: null,
      alliance: null,
      documents: [],
      members,
    })),
  })
}

const mixed = draft([
  {
    district: 1,
    members: [
      member('primary', true, 'ALMA RUÍZ'),
      member('substitute', true, 'JORGE MEZA'),
    ],
  },
  { district: 2, members: [member('primary', true, 'RAÚL CANO')] },
  {
    district: 4,
    members: [member('primary', true), member('substitute', false)],
  },
])

describe('estado de captura', () => {
  it('asigna a cada candidatura el estado menos avanzado de sus integrantes', () => {
    expect(
      mixed.registrations.map((registration) =>
        lowestCaptureState(registrationCapture(mixed, registration, process)),
      ),
    ).toEqual(['complete', 'missing', 'incomplete'])
    expect(lowestCaptureState([])).toBeNull()
  })

  it('cuenta integrantes esperados, capturados e incompletos', () => {
    expect(captureProgress(mixed, process)).toEqual({
      expected_people: 6,
      captured_people: 5,
      incomplete_people: 1,
    })
  })
})

describe('búsqueda de candidaturas', () => {
  function find(query: string, showNames = true) {
    const matches = candidacyMatcher(query, process)
    return mixed.registrations
      .filter((registration) =>
        matches(
          registration,
          showNames
            ? registration.members.map((item) => item.person?.full_name ?? '')
            : [],
        ),
      )
      .map(({ id }) => id)
  }

  it.each([
    ['', [1, 2, 4]],
    ['I', [1]],
    ['ii', [2]],
    ['4', [4]],
    ['distrito iv', [4]],
    ['durango', [1, 4]],
    ['gomez', [2]],
    ['ruiz', [1]],
    ['raúl cano', [2]],
    ['ruiz ii', []],
  ])('«%s» devuelve los distritos %j', (query, expected) => {
    expect(find(query)).toEqual(expected)
  })

  it('no encuentra nombres que la cuenta no puede ver', () => {
    expect(find('ruiz', false)).toEqual([])
  })
})

describe('siguiente acción de un borrador', () => {
  const complete = [member('primary', true), member('substitute', true)]

  it('ordena la acción según lo que falta', () => {
    expect(draftTask(draft([]), process, user)?.title).toBe(
      'Agregar candidaturas',
    )
    expect(draftTask(mixed, process, user)).toEqual({
      title: 'Capturar 1 de 6 integrantes',
      detail: 'Hay 1 integrante con datos incompletos.',
      action: 'Continuar captura',
    })
    expect(
      draftTask(
        draft([
          {
            district: 1,
            members: [member('primary', true), member('substitute', false)],
          },
        ]),
        process,
        user,
      )?.title,
    ).toBe('Completar los datos de 1 integrante')
    expect(
      draftTask(draft([{ district: 1, members: complete }]), process, user)
        ?.title,
    ).toBe('Revisar la solicitud')
  })

  it('no presenta como pendiente un borrador que ya no admite captura', () => {
    expect(draftTask(mixed, { ...process, status: 'closed' }, user)).toBeNull()
  })
})
