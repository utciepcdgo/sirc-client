import { describe, expect, it } from 'vitest'
import { sircContextResponseSchema } from '#/features/sirc/schemas/context.schemas'
import { accreditationKey, portalAccreditations } from './portal-accreditation'

const process = {
  id: 7,
  code: 'PEL',
  name: 'Proceso local',
  status: 'open',
  timezone: 'America/Mexico_City',
  election_date: '2027-06-06',
  registration_opens_at: '2027-03-17',
  registration_closes_at: '2027-03-30',
  political_parties: [
    { id: 1, name: 'Partido sólo en catálogo' },
    { id: 2, name: 'Partido acreditado', logo_url: '/emblema.svg' },
    { id: 3, name: 'Partido asignado para revisión' },
  ],
  independent_applicants: [
    {
      id: 2,
      applicant_name: 'Candidatura independiente de prueba',
      authorization_status: 'authorized',
    },
  ],
  districts: [],
}
const assigned = {
  electoral_process_id: 7,
  scope_type: 'political_party',
  political_party_id: 2,
  responsibility_role: 'registration_responsible',
}

function context(assignments: unknown[]) {
  return sircContextResponseSchema.parse({
    success: true,
    data: { processes: [process], assignments },
  }).data
}

describe('acreditación del portal', () => {
  it('obtiene el nombre y emblema sólo de la acreditación de registro y evita duplicados', () => {
    expect(
      portalAccreditations(
        context([
          {
            ...assigned,
            id: 1,
            responsibility_role: 'reviewer',
            political_party_id: 3,
          },
          { ...assigned, id: 2 },
          { ...assigned, id: 3 },
          {
            ...assigned,
            id: 4,
            electoral_process_id: 99,
            political_party_id: 1,
          },
        ]),
      ),
    ).toEqual([
      {
        id: 2,
        kind: 'political_party',
        name: 'Partido acreditado',
        logoUrl: '/emblema.svg',
      },
    ])
  })

  it('no presenta partidos del catálogo como identidad de una cuenta del IEPC', () => {
    expect(
      portalAccreditations(
        context([
          {
            ...assigned,
            id: 1,
            scope_type: 'process',
            responsibility_role: 'process_admin',
          },
        ]),
      ),
    ).toEqual([])
  })

  it('distingue candidaturas independientes y partidos incluso si coinciden sus IDs', () => {
    const options = portalAccreditations(
      context([
        { ...assigned, id: 1 },
        {
          ...assigned,
          id: 2,
          scope_type: 'independent_applicant',
          political_party_id: null,
          independent_applicant_id: 2,
        },
      ]),
    )
    expect(options.map(accreditationKey)).toEqual([
      'independent_applicant:2',
      'political_party:2',
    ])
  })
})
