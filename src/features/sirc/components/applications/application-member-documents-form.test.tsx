import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { sircQueryKeys } from '#/features/sirc/api/context.api'
import { applicationDraftSchema } from '#/features/sirc/schemas/application.schemas'
import { sircProcessSchema } from '#/features/sirc/schemas/context.schemas'
import type { ApplicationDocumentRequirements } from '#/features/sirc/types/application-editor.types'
import { ApplicationMemberDocumentsForm } from './application-member-documents-form'
import { ApplicationSubmissionPanel } from './application-submission-panel'

vi.mock('#/env', () => ({
  env: {
    VITE_API_URL: 'http://127.0.0.1:8000',
    VITE_XSRF_COOKIE_NAME: 'XSRF-TOKEN',
  },
}))

const process = sircProcessSchema.parse({
  id: 1,
  code: 'PEL',
  name: 'Proceso de prueba',
  status: 'open',
  timezone: 'America/Mexico_City',
  election_date: '2027-06-06',
  registration_opens_at: '2027-03-17',
  registration_closes_at: '2027-03-30',
  political_parties: [],
  independent_applicants: [],
  districts: [],
})

const acceptanceRequirement = {
  type: 'candidate_application_form',
  label: 'Aceptación de la candidatura (Formato 2)',
  description: 'Declaración firmada por la persona postulada.',
  owner_type: 'member',
  owner_id: 3,
  required: true,
  requirement: 'required',
  allowed_files: { pdf: ['application/pdf'] },
  max_bytes: 1024,
} satisfies ApplicationDocumentRequirements['application'][number]

function documentFixture(principle: string, uploaded = false) {
  const proportional = principle === 'proportional_representation'
  const application = applicationDraftSchema.parse({
    id: 1,
    electoral_process_id: 1,
    political_party_id: 1,
    independent_applicant_id: null,
    status: 'draft',
    channel: 'online',
    lock_version: 1,
    created_by_user_id: 1,
    created_at: '2027-03-17',
    updated_at: '2027-03-17',
    documents: [],
    registrations: [
      {
        id: 2,
        electoral_contest_id: 1,
        registration_modality: proportional
          ? 'legislative_proportional_list'
          : 'legislative_district_formula',
        office_type: 'local_deputy',
        election_principle: principle,
        scope_type: proportional ? 'statewide' : 'district',
        electoral_district_id: proportional ? null : 1,
        municipality_id: null,
        competent_authority_type: 'general_council',
        competent_municipality_id: null,
        sponsoring_party_id: 1,
        list_position: proportional ? 1 : null,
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
        members: [
          {
            id: 3,
            candidate_person_id: 1,
            alliance_nomination_assignment_id: null,
            role: 'primary',
            seeks_consecutive_election: false,
            person: null,
            nomination_assignment: null,
            details: null,
            affirmative_actions: [],
            documents: uploaded
              ? [
                  {
                    id: 4,
                    type: acceptanceRequirement.type,
                    original_name: 'aceptacion.pdf',
                    status: 'ready',
                    scan_status: 'pending',
                    verification_status: 'pending',
                  },
                ]
              : [],
          },
        ],
      },
    ],
  })
  const [registration] = application.registrations
  const [member] = registration.members
  const contract: ApplicationDocumentRequirements = {
    schema_version: 'test',
    application_id: application.id,
    application: [
      {
        ...acceptanceRequirement,
        type: 'signed_registration_request',
        label: 'Solicitud de registro (Formato 1)',
        owner_type: 'application',
        owner_id: application.id,
      },
      {
        ...acceptanceRequirement,
        type: 'electoral_platform_registration_certificate',
        label: 'Constancia de registro de la plataforma electoral',
        owner_type: 'application',
        owner_id: application.id,
        required: false,
        requirement: 'optional',
      },
    ],
    registrations: [
      {
        registration_id: registration.id,
        requirements: [
          {
            ...acceptanceRequirement,
            type: 'statutory_selection_certificate',
            label: 'Selección estatutaria',
            owner_type: 'registration',
            owner_id: registration.id,
            required: false,
            requirement: 'optional',
          },
        ],
        members: [
          {
            member_id: member.id,
            role: member.role,
            requirements: [
              acceptanceRequirement,
              {
                ...acceptanceRequirement,
                type: 'birth_certificate',
                label: 'Acta de nacimiento',
              },
            ],
          },
        ],
      },
    ],
  }
  const client = new QueryClient()
  client.setQueryData(
    sircQueryKeys.applicationDocumentRequirements(application.id),
    contract,
  )
  return { application, registration, member, client, contract }
}

function renderDocuments(principle: string, uploaded = false) {
  const { application, registration, member, client } = documentFixture(
    principle,
    uploaded,
  )
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <ApplicationMemberDocumentsForm
        application={application}
        registration={registration}
        member={member}
        process={process}
        canAccessSharedDocuments
        onClose={() => {}}
      />
    </QueryClientProvider>,
  )
}

describe('Formato 2 en la carga de documentos', () => {
  it.each([
    ['majority_relative', 'MR'],
    ['proportional_representation', 'RP'],
  ])(
    'identifica el Formato 2 de %s sin modificar otros formatos',
    (principle, abbreviation) => {
      const html = renderDocuments(principle)

      expect(html).toContain(
        `aria-label="Seleccionar archivo: Aceptación de la candidatura (Formato 2, ${abbreviation})"`,
      )
      expect(html).toContain(
        'aria-label="Seleccionar archivo: Acta de nacimiento"',
      )
    },
  )

  it('mantiene visible el archivo de RP que ya estaba cargado', () => {
    const html = renderDocuments('proportional_representation', true)

    expect(html).toContain('Aceptación de la candidatura (Formato 2, RP)')
    expect(html).toContain('aceptacion.pdf')
    expect(html).toContain('Reemplazar')
  })
})

describe('Selección estatutaria en la presentación', () => {
  it('muestra el Formato 1 obligatorio y el escrito optativo en el mismo apartado', () => {
    const { application, client } = documentFixture('majority_relative')
    const html = renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <ApplicationSubmissionPanel
          application={application}
          process={process}
          canEdit
          canPresent={false}
          actorName="SOMOS"
        />
      </QueryClientProvider>,
    )
    const groupedFields = html.match(/<fieldset[^>]*>[\s\S]*?<\/fieldset>/)?.[0]
    expect(groupedFields).toContain('Solicitud de registro (Formato 1)')
    expect(groupedFields).toContain('Selección estatutaria')
    expect(groupedFields).toContain('Obligatorio')
    expect(groupedFields).toContain('Opcional')
    expect(groupedFields).toContain(
      'no incluye la manifestación de selección estatutaria',
    )
    expect(groupedFields).not.toContain(
      'Constancia de registro de la plataforma electoral',
    )
    expect(html).toContain('Constancia de registro de la plataforma electoral')
    expect(html).not.toContain('Presentar solicitud')
  })

  it('ya no muestra la selección estatutaria en los documentos personales', () => {
    const html = renderDocuments('majority_relative')
    expect(html).not.toContain('Selección estatutaria')
    expect(html).toContain('Seleccionar archivo: Aceptación de la candidatura')
  })

  it('separa las fórmulas y conserva el archivo que pertenece a la seleccionada', () => {
    const { application, registration, client, contract } =
      documentFixture('majority_relative')
    const file = {
      id: 25,
      type: 'statutory_selection_certificate',
      original_name: 'seleccion-distrito.pdf',
      status: 'ready',
      scan_status: 'pending',
      verification_status: 'pending',
    } as const
    const other = {
      ...registration,
      id: 6,
      electoral_district_id: null,
      election_principle: 'proportional_representation',
      list_position: 4,
      documents: [{ ...file, id: 26, original_name: 'seleccion-lista-a.pdf' }],
    } as const
    client.setQueryData(
      sircQueryKeys.applicationDocumentRequirements(application.id),
      {
        ...contract,
        registrations: [
          ...contract.registrations,
          {
            ...contract.registrations[0],
            registration_id: other.id,
            requirements: contract.registrations[0].requirements.map(
              (requirement) => ({ ...requirement, owner_id: other.id }),
            ),
          },
        ],
      },
    )
    const first = { ...registration, documents: [file] }
    function render(registrations: typeof application.registrations) {
      return renderToStaticMarkup(
        <QueryClientProvider client={client}>
          <ApplicationSubmissionPanel
            application={{ ...application, registrations }}
            process={process}
            canEdit
            canPresent
            actorName="SOMOS"
          />
        </QueryClientProvider>,
      )
    }
    const mr = render([first, { ...other, documents: [...other.documents] }])
    expect(mr).toContain('Fórmula para la selección estatutaria')
    expect(mr).toContain('seleccion-distrito.pdf')
    expect(mr).not.toContain('seleccion-lista-a.pdf')
    const rp = render([{ ...other, documents: [...other.documents] }, first])
    expect(rp).toContain('Lista A, posición 4')
    expect(rp).toContain('seleccion-lista-a.pdf')
    expect(rp).not.toContain('seleccion-distrito.pdf')
  })
})
