import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type * as ReactRouter from '@tanstack/react-router'
import { PortalAccreditationContext } from '#/features/sirc/lib/portal-accreditation'
import { registrationDossierSchema } from '#/features/sirc/schemas/dossier.schemas'
import { RegistrationDossierPage } from './registration-dossier-page'

vi.mock('#/env', () => ({
  env: {
    VITE_API_URL: 'http://127.0.0.1:8000',
    VITE_XSRF_COOKIE_NAME: 'XSRF-TOKEN',
  },
}))

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof ReactRouter>()),
  useNavigate: () => vi.fn(),
  Link: ({
    to,
    params,
    preload: _preload,
    ...props
  }: React.ComponentProps<'a'> & {
    to: string
    params?: Record<string, string>
    preload?: string
  }) => (
    <a
      {...props}
      href={to.replace(/\$(\w+)/g, (_, key) => params?.[String(key)] ?? '')}
    />
  ),
}))

const member = { id: 12, role: 'primary', name: 'ANA PÉREZ' }
const other = { id: 13, role: 'substitute', name: 'LUIS GARCÍA' }
const firstParty = { id: 3, name: 'Morena', acronym: 'MORENA' }
const secondParty = {
  id: 4,
  name: 'Partido Verde Ecologista de México',
  acronym: 'PVEM',
}
const pending = {
  id: 24,
  cause: 'data_correction',
  reason: 'Corrección de datos',
  status: 'pending',
  original_registration_id: 81,
  original_member_id: 12,
  original_member: member,
  original_application_id: 41,
  replacement_registration_id: 82,
  replacement_application_id: 42,
  requested_at: '2027-03-19T10:00:00-06:00',
  resolved_at: null,
}

function dossierPage(
  options: {
    pending?: boolean
    proportional?: boolean
    historical?: boolean
    direct?: boolean
    physicalReplacement?: boolean
  } = {},
) {
  const dossier = registrationDossierSchema.parse({
    registration: {
      id: 81,
      status: 'under_review',
      registration_type: 'ordinary',
      alliance_id: options.direct ? null : 1,
      sponsoring_party_id: 3,
      claimed_affirmative_action_category_id: null,
      resolution_number: null,
      resolved_at: null,
    },
    capabilities: {
      can_view_internal_review: false,
      can_respond_to_requirements: true,
      can_start_substitution: true,
      allowed_substitution_causes: ['during_registration'],
      correction_members: [
        options.historical
          ? { ...member, id: 15, name: 'ANA PÉREZ VILLA' }
          : member,
      ],
      substitution_members: [member, other],
    },
    application: {
      id: 41,
      folio: 'SIRC-0042',
      status: 'under_review',
      electoral_process_id: 7,
      political_party_id: options.direct ? 3 : null,
      alliance_id: options.direct ? null : 1,
      independent_applicant_id: null,
      submitted_at: '2027-03-18',
      payload_hash: null,
    },
    registration_subject: options.direct
      ? { type: 'political_party', name: 'Morena' }
      : { type: 'coalition', name: 'Juntos Hacemos Historia' },
    political_party: options.direct ? firstParty : null,
    alliance: options.direct
      ? null
      : {
          id: 1,
          name: 'Juntos Hacemos Historia',
          acronym: null,
          type: 'coalition',
          emblem_url: null,
        },
    election: {
      id: 5,
      code: 'DIP',
      name: 'Diputaciones',
      type: 'legislative',
      registration_modality: options.proportional
        ? 'legislative_proportional_list'
        : 'legislative_district_formula',
      office_type: 'local_deputy',
      election_principle: options.proportional
        ? 'proportional_representation'
        : 'majority_relative',
      scope_type: options.proportional ? 'statewide' : 'district',
      electoral_district_id: options.proportional ? null : 1,
      municipality_id: null,
      list_position: options.proportional ? 2 : null,
    },
    territory: {
      district: options.proportional
        ? null
        : {
            id: 1,
            number: 1,
            roman_numeral: 'I',
            name: 'Distrito I',
            head_name: 'Durango',
          },
      municipality: null,
    },
    members: [member, other].map((item) => ({
      id: item.id,
      role: item.role,
      ...(item.id === 12 && options.historical ? { is_substituted: true } : {}),
      origin_political_party: options.direct
        ? null
        : item.id === 12
          ? firstParty
          : secondParty,
      seeks_consecutive_election: false,
      person: {
        id: item.id,
        full_name: item.name,
        birth_date: '1990-01-01',
        parity_gender: 'female',
      },
      details: null,
      documents: [],
      affirmative_actions: [],
    })),
    substitution_history: options.physicalReplacement
      ? [{
          ...pending,
          cause: 'renunciation',
          status: 'approved',
          replacement_channel: 'physical',
          replacement_name: 'PERSONA ENTRANTE',
          replacement_folio: 'FIS-7-000042',
        }]
      : options.pending
        ? [pending]
        : [],
    application_documents: [],
    registration_documents: [],
    requirements: [],
    timeline: [],
  })
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <PortalAccreditationContext.Provider
        value={{
          kind: 'political_party',
          id: firstParty.id,
          name: firstParty.name,
        }}
      >
        <RegistrationDossierPage dossier={dossier} />
      </PortalAccreditationContext.Provider>
    </QueryClientProvider>,
  )
}

describe('expediente de candidatura', () => {
  it('destaca el territorio y muestra acciones sólo para el carácter acreditado', () => {
    const html = dossierPage()
    expect(html).toMatch(/<h1[^>]*>Distrito I · Durango<\/h1>/)
    expect(html.indexOf('Distrito I · Durango')).toBeLessThan(
      html.indexOf('Solicitud SIRC-0042'),
    )
    expect(html.match(/Coalición Juntos Hacemos Historia/g)).toHaveLength(1)
    expect(html).not.toContain('Expediente de candidatura')
    expect(html).toContain(
      'aria-label="Corregir datos: Propietario, ANA PÉREZ"',
    )
    expect(html).toContain(
      'aria-label="Iniciar sustitución: Propietario, ANA PÉREZ"',
    )
    expect(html).not.toContain('Iniciar sustitución: Suplente, LUIS GARCÍA')
    expect(html).toContain('Siglado a Partido Verde Ecologista de México')
  })

  it('reemplaza los botones de la persona con un enlace si ya tiene una corrección en trámite', () => {
    const html = dossierPage({ pending: true, direct: true })
    expect(html).toContain('Ver corrección')
    expect(html).toContain('href="/solicitudes/42"')
    expect(html).not.toContain('Corregir datos: Propietario')
    expect(html).not.toContain('Iniciar sustitución: Propietario')
    expect(html).toContain('Iniciar sustitución: Suplente, LUIS GARCÍA')
  })

  it('separa la versión vigente de la presentada sin habilitar acciones para la persona anterior', () => {
    const html = dossierPage({ historical: true })
    expect(html).toContain('Corregir datos: Propietario, ANA PÉREZ VILLA')
    expect(html).not.toContain('Iniciar sustitución: Propietario, ANA PÉREZ')
    expect(html).toContain('Versión anterior · ANA PÉREZ')
  })

  it('identifica el reemplazo físico sin enlazar a un expediente que el portal no puede abrir', () => {
    const html = dossierPage({ historical: true, physicalReplacement: true })
    expect(html).toContain('Sustituida por PERSONA ENTRANTE · FIS-7-000042')
    expect(html).not.toContain('href="/solicitudes/42/candidaturas/82"')
  })

  it('usa la posición de representación proporcional cuando no hay territorio y no repite el partido acreditado', () => {
    const html = dossierPage({ proportional: true, direct: true })
    expect(html).toMatch(
      /<h1[^>]*>Representación proporcional · Posición 2<\/h1>/,
    )
    expect(html).not.toContain('Morena')
  })
})
