import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { sircQueryKeys } from '#/features/sirc/api/context.api'
import type { ApplicationCompliance } from '#/features/sirc/types/application.types'
import { ApplicationCompliancePanel } from './application-compliance-panel'

vi.mock('#/env', () => ({
  env: {
    VITE_API_URL: 'http://127.0.0.1:8000',
    VITE_XSRF_COOKIE_NAME: 'XSRF-TOKEN',
  },
}))

const summary: ApplicationCompliance = {
  capture: {
    captured_people: 2,
    expected_people: 3,
    received_documents: 8,
    verified_documents: 5,
    by_sex: { female: 1, male: 0, non_binary: 1, pending: 1 },
  },
  parity: [
    {
      political_party_id: 1,
      political_party_name: 'Partido A',
      election_type: 'legislative',
      total_primary_candidates: 3,
      female_primary_candidates: 1,
      minimum_female_candidates: 2,
      status: 'in_progress',
      message: 'La comparación es preliminar.',
    },
  ],
  affirmative_actions: [
    {
      code: 'disability',
      name: 'Discapacidad',
      election_type: 'municipal',
      registered_formulas: 0,
      required_formulas: 1,
      missing_formulas: 1,
      status: 'not_met',
      message: 'Falta una fórmula.',
    },
  ],
  indigenous_requirement: {
    registered_designated_districts: 0,
    declared_formulas: 0,
    complete_formulas: 0,
    missing_formulas: 0,
    status: 'not_required',
    message:
      'La postulación indígena es voluntaria, también en el Distrito XV.',
  },
}

const youthReview: NonNullable<ApplicationCompliance['young_person_review']> = {
  reference: 'Artículo 37',
  scope: 'alliance',
  lock_version: 2,
  presented: {
    required: 2,
    identified: 1,
    with_verified_birth_certificates: 0,
    pending: 1,
    status: 'observation',
    attention: 'attention',
  },
  current_draft: null,
  formulas: [
    {
      registration_id: 81,
      status: 'observation',
      attention: 'attention',
      message: 'La fórmula requiere revisión.',
    },
  ],
}

function panel(data: ApplicationCompliance, lockVersion = 2) {
  const client = new QueryClient()
  client.setQueryData(sircQueryKeys.applicationCompliance(42), data)
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <ApplicationCompliancePanel
        applicationId={42}
        directPartyId={null}
        shared
        lockVersion={lockVersion}
        territoryByRegistration={new Map([[81, 'Distrito I']])}
      />
    </QueryClientProvider>,
  )
}

describe('pestaña de cumplimiento', () => {
  it('distingue las cifras de la solicitud de las reglas por elección', () => {
    const html = panel(summary)
    expect(html).toContain('Incluye a todos los partidos del convenio.')
    expect(html).toContain('Verificados por el IEPC')
    expect(html).toMatch(
      /Diputaciones.*Paridad.*Partido A.*Ayuntamientos.*Medidas compensatorias.*Discapacidad/,
    )
    expect(html).toContain('de 2 propietarias')
    expect(html).toContain('de 1 fórmula')
    expect(html).toContain('Sin mínimo obligatorio')
  })

  it('no muestra un cero si falta el conteo de documentos verificados', () => {
    expect(
      panel({
        ...summary,
        capture: { ...summary.capture, verified_documents: undefined },
      }),
    ).not.toContain('Verificados por el IEPC')
  })

  it('conserva el conteo de observaciones y oculta los resultados desactualizados', () => {
    const data = { ...summary, young_person_review: youthReview }
    expect(panel(data)).toContain('Observaciones por fórmula (1)')
    const stale = panel(data, 3)
    expect(stale).toContain('La revisión previa está pendiente de actualizar.')
    expect(stale).not.toContain('Observaciones por fórmula')
  })
})
