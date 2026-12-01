import { describe, expect, it } from 'vitest'
import { findCivilState, normalizePlace } from './civil-geography'

const states = [
  { code: '10', name: 'DURANGO', municipalities: ['DURANGO', 'CANATLÁN'] },
  { code: '14', name: 'JALISCO', municipalities: ['GUADALAJARA'] },
  { code: '09', name: 'CIUDAD DE MÉXICO', municipalities: ['COYOACÁN'] },
]

describe('civil geography selectors', () => {
  it('restricts municipality options to the selected state', () => {
    expect(findCivilState(states, 'Durango')?.municipalities).toEqual([
      'DURANGO',
      'CANATLÁN',
    ])
    expect(findCivilState(states, 'Durango')?.municipalities).not.toContain(
      'GUADALAJARA',
    )
    expect(findCivilState(states, 'Jalisco')?.municipalities).toEqual([
      'GUADALAJARA',
    ])
  })
  it('supports accents and saved state names', () => {
    expect(findCivilState(states, ' distrito federal ')?.code).toBe('09')
    expect(findCivilState(states, 'ciudad de mexico')?.code).toBe('09')
    expect(normalizePlace('  Canatlán  ')).toBe('CANATLAN')
  })
  it('does not default an unknown state to Durango', () => {
    expect(findCivilState(states, '')).toBeUndefined()
    expect(findCivilState(states, 'ANTIOQUIA')).toBeUndefined()
  })
})
