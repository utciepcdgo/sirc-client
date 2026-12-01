import { describe, expect, it } from 'vitest'

import { groupComplianceByElection, parityPartyLabel } from './compliance-presentation'

const parity = {
  political_party_id: 1,
  political_party_name: 'SOMOS',
  election_type: 'legislative',
  total_primary_candidates: 4,
  female_primary_candidates: 2,
  minimum_female_candidates: 2,
  status: 'met' as const,
  message: 'Captura suficiente.',
}

const measure = {
  code: 'young_person',
  name: 'Persona joven',
  election_type: 'legislative',
  registered_formulas: 1,
  required_formulas: 2,
  missing_formulas: 1,
  status: 'in_progress' as const,
  message: 'Una fórmula pendiente.',
}

describe('contexto en el panel de cumplimiento', () => {
  it('agrupa la paridad y las medidas de una misma elección', () => {
    expect(groupComplianceByElection({
      parity: [parity],
      affirmative_actions: [measure],
    })).toEqual([{ type: 'legislative', parity: [parity], measures: [measure] }])
  })

  it('conserva los grupos distintos en una solicitud con más de una elección', () => {
    const municipal = { ...measure, election_type: 'municipal' }
    expect(groupComplianceByElection({
      parity: [parity],
      affirmative_actions: [measure, municipal],
    })).toEqual([
      { type: 'legislative', parity: [parity], measures: [measure] },
      { type: 'municipal', parity: [], measures: [municipal] },
    ])
  })

  it('omite el partido directo, pero identifica a cada partido del convenio', () => {
    expect(parityPartyLabel(parity, 1)).toBeUndefined()
    expect(parityPartyLabel(parity, 2)).toBe('SOMOS')
    expect(parityPartyLabel(parity, null)).toBe('SOMOS')
  })
})
