import { QueryClient } from '@tanstack/react-query'
import { createMemoryHistory, createRouter } from '@tanstack/react-router'
import { describe, expect, it, vi } from 'vitest'

import { routeTree } from './routeTree.gen'

vi.mock('#/env', () => ({
  env: {
    VITE_APP_TITLE: 'SIRC',
    VITE_API_URL: 'http://127.0.0.1:8000',
    VITE_XSRF_COOKIE_NAME: 'XSRF-TOKEN',
  },
}))

describe('navegación al expediente de una candidatura', () => {
  it('conserva la URL pública sin montar el resumen de la solicitud encima del expediente', () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: ['/solicitudes/42'] }),
    })

    const summary = router.matchRoutes('/solicitudes/42').at(-1)
    expect(summary?.routeId).toBe('/_portal/solicitudes/$applicationId')

    const destination = router.buildLocation({
      to: '/solicitudes/$applicationId/candidaturas/$registrationId',
      params: { applicationId: '42', registrationId: '81' },
    })
    expect(destination.pathname).toBe('/solicitudes/42/candidaturas/81')

    const matches = router.matchRoutes(destination.pathname)
    expect(matches.map((match) => match.routeId)).toEqual([
      '__root__',
      '/_portal',
      '/_portal/solicitudes',
      '/_portal/solicitudes/$applicationId_/candidaturas/$registrationId',
    ])
    expect(matches.at(-1)?.params).toEqual({
      applicationId: '42',
      registrationId: '81',
    })
  })
})
