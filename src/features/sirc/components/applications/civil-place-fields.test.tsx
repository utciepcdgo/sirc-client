import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { CivilPlaceFields } from './civil-place-fields'

const field = (name: string, value: string) => ({
  name,
  state: { value, meta: { errors: [], isValid: true } },
  handleChange: () => {},
  handleBlur: () => {},
})

describe('birthplace and residence fields', () => {
  it('renders foreign birthplace as free inputs with generic labels and saved values', () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <CivilPlaceFields
          foreign
          stateField={field('birthStateName', 'ANTIOQUIA')}
          municipalityField={field('birthMunicipalityName', 'MEDELLÍN')}
        />
      </QueryClientProvider>,
    )
    expect(html).toContain('Estado, provincia o departamento')
    expect(html).toContain('Ciudad o localidad')
    expect(html).toContain('value="ANTIOQUIA"')
    expect(html).toContain('value="MEDELLÍN"')
    expect(html).not.toContain('role="combobox"')
  })
})
