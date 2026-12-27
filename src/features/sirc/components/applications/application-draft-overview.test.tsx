import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type * as ReactRouter from '@tanstack/react-router'

import { sircQueryKeys } from '#/features/sirc/api/context.api'
import { applicationDraftSchema } from '#/features/sirc/schemas/application.schemas'
import { sircContextResponseSchema } from '#/features/sirc/schemas/context.schemas'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import { ApplicationDraftOverview } from './application-draft-overview'

vi.mock('#/env', () => ({
  env: {
    VITE_API_URL: 'http://127.0.0.1:8000',
    VITE_XSRF_COOKIE_NAME: 'XSRF-TOKEN',
  },
}))

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof ReactRouter>()),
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

const context = sircContextResponseSchema.parse({
  success: true,
  data: {
    assignments: [],
    processes: [
      {
        id: 1,
        code: 'PEL',
        name: 'Proceso de prueba',
        status: 'open',
        timezone: 'America/Mexico_City',
        election_date: '2027-06-06',
        registration_opens_at: '2027-03-17',
        registration_closes_at: '2027-03-30',
        political_parties: [{ id: 1, name: 'SOMOS', acronym: 'SOMOS' }],
        independent_applicants: [],
        districts: [
          {
            id: 1,
            number: 1,
            roman_numeral: 'I',
            name: 'Distrito I',
            head_name: 'Durango',
            status: 'active',
          },
        ],
      },
    ],
  },
}).data

const siglado = {
  id: 71,
  alliance_id: 9,
  alliance_name: 'Convenio de prueba',
  electoral_contest_id: 1,
  election_name: 'Diputaciones',
  political_party_id: 1,
  political_party_name: 'SOMOS',
  registration_modality: 'legislative_district_formula',
  office_type: 'local_deputy',
  electoral_district_id: 1,
  municipality_id: null,
  list_position: null,
  member_role: 'primary',
  district_name: 'Distrito I',
  municipality_name: null,
} as const

function page(
  status: 'draft' | 'under_review',
  folio?: string,
  substitution = false,
  options: {
    shared?: NonNullable<ApplicationDraft['alliance']>['type']
    samePartyForBothRoles?: boolean
    capturedRoles?: Array<'primary' | 'substitute'>
    manage?: boolean
    readOnly?: boolean
    individual?: boolean
    proportional?: boolean
    grants?: Array<{ political_party_id: number; can_submit: boolean }>
    alsoDirect?: boolean
    noSubmitPermission?: boolean
  } = {},
) {
  const capturedRoles = options.capturedRoles ?? []
  const alliance = options.shared
    ? {
        id: 9,
        name: siglado.alliance_name,
        acronym: null,
        type: options.shared,
        emblem_url: null,
      }
    : null
  const application = applicationDraftSchema.parse({
    id: 42,
    electoral_process_id: 1,
    political_party_id: alliance ? null : 1,
    alliance_id: alliance?.id ?? null,
    alliance,
    independent_applicant_id: null,
    channel: 'online',
    status,
    folio,
    lock_version: 1,
    created_by_user_id: 1,
    created_at: '2027-03-17T09:00:00Z',
    updated_at: '2027-03-17T09:00:00Z',
    documents: [],
    registrations: [
      {
        id: 81,
        electoral_contest_id: 1,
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
        competent_authority_type: 'general_council',
        competent_municipality_id: null,
        alliance_id: alliance?.id ?? null,
        sponsoring_party_id: 1,
        list_position: options.proportional ? 2 : null,
        status,
        registration_type: substitution ? 'substitution' : 'ordinary',
        substitution_target_role: options.individual ? 'substitute' : null,
        supersedes: substitution
          ? { id: 23, registration_application_id: 17 }
          : null,
        contest: {
          id: 1,
          code: 'DIP',
          name: 'Diputaciones',
          type: 'legislative',
        },
        sponsoring_party: null,
        alliance,
        documents: [],
        members: capturedRoles.map((role, index) => ({
          id: index + 1,
          role,
          candidate_person_id: index + 1,
          alliance_nomination_assignment_id: role === 'primary' ? 71 : 72,
          seeks_consecutive_election: false,
          person: null,
          nomination_assignment: null,
          details: null,
          documents: [],
          affirmative_actions: [],
        })),
      },
    ],
  })
  const queryClient = new QueryClient()
  queryClient.setQueryData(sircQueryKeys.applicationCompliance(42), {
    capture: {
      captured_people: capturedRoles.length,
      expected_people: 2,
      by_sex: { female: 0, male: 0, non_binary: 0, pending: 2 },
    },
    parity: [],
    affirmative_actions: [],
    indigenous_requirement: {
      status: 'not_required',
      message: 'Sin declaraciones',
    },
  })
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <ApplicationDraftOverview
        application={application}
        user={{
          roles: [],
          permissions: [
            'sirc-access',
            ...(options.readOnly ? [] : ['sirc-candidacy-edit']),
            ...(options.noSubmitPermission ? [] : ['sirc-candidacy-submit']),
            ...(options.manage ? ['sirc-process-manage'] : []),
          ],
        }}
        context={{
          ...context,
          processes: context.processes.map((process) => ({
            ...process,
            status: substitution ? 'closed' : process.status,
            political_parties:
              options.grants && !options.alsoDirect
                ? []
                : process.political_parties,
            alliance_capture_grants: options.grants?.map((grant) => ({
              alliance_id: 9,
              ...grant,
            })),
            nomination_assignments: alliance
              ? [
                  siglado,
                  {
                    ...siglado,
                    id: 72,
                    member_role: 'substitute',
                    political_party_id: options.samePartyForBothRoles ? 1 : 2,
                    political_party_name: options.samePartyForBothRoles
                      ? 'SOMOS'
                      : 'Otro partido',
                  },
                ]
              : [],
          })),
        }}
      />
    </QueryClientProvider>,
  )
}

describe('vista de solicitudes', () => {
  it('una delegación parcial permite capturar su carácter, sin presentar ni acceder a documentos compartidos', () => {
    const html = page('draft', undefined, false, {
      shared: 'common_candidacy',
      grants: [{ political_party_id: 1, can_submit: true }],
    })
    expect(html).toContain('0 de 1 integrante capturado')
    expect(html).toContain('>Capturar<')
    expect(html).not.toContain('Presentar solicitud')
    expect(html).not.toContain('Documentos de la solicitud')
    expect(html).not.toContain('Cumplimiento')
  })

  it('separa los documentos compartidos de la presentación', () => {
    const grants = [
      { political_party_id: 1, can_submit: true },
      { political_party_id: 2, can_submit: false },
    ]
    const html = page('draft', undefined, false, {
      shared: 'partial_coalition',
      grants,
    })
    expect(html).toContain('0 de 2 integrantes capturados')
    expect(html).toContain('Documentos de la solicitud')
    expect(html).not.toContain('Presentar solicitud')
    expect(
      page('draft', undefined, false, {
        shared: 'partial_coalition',
        grants: grants.map((grant) => ({ ...grant, can_submit: true })),
      }),
    ).toContain('Presentar solicitud')
  })

  it('ni el acceso directo al convenio ni el acceso completo sustituyen el permiso de presentar', () => {
    const mixed = page('draft', undefined, false, {
      shared: 'partial_coalition',
      grants: [{ political_party_id: 2, can_submit: false }],
      alsoDirect: true,
    })
    expect(mixed).toContain('0 de 2 integrantes capturados')
    expect(mixed).not.toContain('Presentar solicitud')
    expect(
      page('draft', undefined, false, { noSubmitPermission: true }),
    ).not.toContain('Presentar solicitud')
  })

  it('ofrece el acuse solo con acceso al expediente completo y evita enlaces de revisión no autorizados', () => {
    const captureGrants = [
      { political_party_id: 1, can_submit: false },
      { political_party_id: 2, can_submit: false },
    ]
    const html = page('under_review', 'SIRC-42', false, {
      shared: 'partial_coalition',
      grants: captureGrants,
    })
    expect(html).toContain('Consultar comprobante')
    expect(html).not.toContain('Ver expediente')
    expect(
      page('under_review', 'SIRC-42', false, {
        shared: 'partial_coalition',
        grants: captureGrants.slice(0, 1),
      }),
    ).not.toContain('Consultar comprobante')
  })
  it('muestra el avance, las pestañas y la acción de presentación en el borrador', () => {
    const html = page('draft')
    expect(html).toContain('0 de 2 integrantes capturados')
    expect(html).toContain('role="tablist"')
    expect(html).toContain('Cumplimiento')
    expect(html).toContain('Presentar solicitud')
    expect(html).not.toContain('Consultar comprobante')
    expect(html).toContain(
      'aria-label="Acciones de la candidatura: Distrito I, Durango"',
    )
  })

  it('muestra solo los caracteres siglados al partido en una candidatura común', () => {
    const html = page('draft', undefined, false, {
      shared: 'common_candidacy',
      capturedRoles: ['substitute'],
    })

    expect(html).toContain('0 de 1 integrante capturado')
    expect(html).toContain('Siglado de la candidatura común')
    expect(html).toContain('según el siglado aprobado.')
  })

  it('cuenta el carácter siglado aunque el otro partido ya haya capturado el suyo', () => {
    expect(
      page('draft', undefined, false, {
        shared: 'common_candidacy',
        capturedRoles: ['primary', 'substitute'],
      }),
    ).toContain('1 de 1 integrante capturado')
  })

  it('espera dos integrantes cuando ambos caracteres se siglan al mismo partido', () => {
    expect(
      page('draft', undefined, false, {
        shared: 'common_candidacy',
        samePartyForBothRoles: true,
        capturedRoles: ['primary'],
      }),
    ).toContain('1 de 2 integrantes capturados')
  })

  it.each([
    'partial_coalition',
    'flexible_coalition',
    'total_coalition',
  ] as const)('muestra el avance por siglado en %s', (shared) => {
    const html = page('draft', undefined, false, {
      shared,
      capturedRoles: ['substitute'],
    })

    expect(html).toContain('0 de 1 integrante capturado')
    expect(html).toContain('Solicitud compartida de coalición')
    expect(
      page('draft', undefined, false, {
        shared,
        capturedRoles: ['primary', 'substitute'],
      }),
    ).toContain('1 de 1 integrante capturado')
    expect(
      page('draft', undefined, false, {
        shared,
        samePartyForBothRoles: true,
        capturedRoles: ['primary'],
      }),
    ).toContain('1 de 2 integrantes capturados')
  })

  it('ofrece el acuse y el expediente de una solicitud en revisión, sin captura', () => {
    const html = page('under_review', 'SIRC-42')
    expect(html).toContain('Consultar comprobante')
    expect(html).toContain('href="/solicitudes/42/candidaturas/81"')
    expect(html).toContain('Ver expediente')
    expect(html).not.toContain('Presentar solicitud')
    expect(html).not.toContain('>Capturar<')
    expect(html).not.toContain('Acciones de la candidatura:')
  })

  it('muestra la posición y ambos caracteres de la Lista A sin asignar un distrito', () => {
    const html = page('draft', undefined, false, { proportional: true })

    expect(html).toContain('Lista A')
    expect(html).toContain('Representación proporcional, posición 2')
    expect(html).toContain('>Propietaria<')
    expect(html).toContain('>Suplente<')
    expect(html).toContain('0 de 2 integrantes capturados')
    expect(html).not.toContain('Distrito I')
  })

  it('permite preparar y presentar una sustitución después del registro inicial', () => {
    const html = page('draft', undefined, true)
    expect(html).toContain('Presentar solicitud')
    expect(html).toContain('href="/solicitudes/17/candidaturas/23"')
    expect(html).not.toContain('Captura no disponible')
  })

  it('no ofrece la presentación ordinaria por persona con el registro cerrado', () => {
    const html = page('draft', undefined, true, { individual: true })
    expect(html).not.toContain('Presentar solicitud')
    expect(html).not.toContain('>Capturar<')
    expect(html).toContain('Captura no disponible')
  })

  it('reserva retirar fórmulas compartidas para quien administra el proceso', () => {
    expect(
      page('draft', undefined, false, { shared: 'partial_coalition' }),
    ).not.toContain('Acciones de la candidatura:')
    expect(
      page('draft', undefined, false, {
        shared: 'partial_coalition',
        manage: true,
      }),
    ).toContain('Acciones de la candidatura: Distrito I, Durango')
  })

  it('no ofrece quitar un registro a quien sólo puede consultar el borrador', () => {
    expect(page('draft', undefined, false, { readOnly: true })).not.toContain(
      'Acciones de la candidatura:',
    )
  })
})
