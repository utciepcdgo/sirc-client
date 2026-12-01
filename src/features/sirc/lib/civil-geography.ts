import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'
import { apiRequest } from '#/features/sirc/api/client'

export const civilStateSchema = z.object({
  code: z.string(),
  name: z.string(),
  municipalities: z.array(z.string()),
})
export type CivilState = z.infer<typeof civilStateSchema>
export const normalizePlace = (name: string) =>
  name
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
export const findCivilState = (states: CivilState[], name: string) => {
  const aliases: Record<string, string> = {
    'ESTADO DE MEXICO': 'MEXICO',
    'DISTRITO FEDERAL': 'CIUDAD DE MEXICO',
    COAHUILA: 'COAHUILA DE ZARAGOZA',
    MICHOACAN: 'MICHOACAN DE OCAMPO',
    VERACRUZ: 'VERACRUZ DE IGNACIO DE LA LLAVE',
  }
  const normalized = normalizePlace(name)
  return states.find(
    (state) =>
      normalizePlace(state.name) === (aliases[normalized] ?? normalized),
  )
}

export const civilGeographyQueryOptions = () =>
  queryOptions({
    queryKey: ['sirc', 'mexico-civil-geography'],
    staleTime: 24 * 60 * 60_000,
    queryFn: async ({ signal }) => {
      const response = await apiRequest(
        '/api/sirc/catalogs/mexico-civil-geography',
        { signal },
      )
      return z
        .object({ data: z.object({ states: z.array(civilStateSchema) }) })
        .parse(response).data.states
    },
  })
