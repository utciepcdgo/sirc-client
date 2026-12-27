import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type * as ReactRouter from '@tanstack/react-router'

import { ApiError } from '#/features/sirc/api/client'
import { getRouter } from '#/router'
import { RouteError, RouteNotFound } from './route-states'

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof ReactRouter>()),
  useRouter: () => ({ invalidate: () => Promise.resolve() }),
  Link: ({ to, ...props }: React.ComponentProps<'a'> & { to: string }) => (
    <a {...props} href={to} />
  ),
}))

describe('páginas de error', () => {
  it('el enrutador usa las páginas propias', () => {
    const { options } = getRouter()
    expect(options.defaultErrorComponent).toBe(RouteError)
    expect(options.defaultNotFoundComponent).toBe(RouteNotFound)
  })

  it('muestra en español una dirección inexistente', () => {
    const html = renderToStaticMarkup(<RouteNotFound />)
    expect(html).toContain('Página no encontrada')
    expect(html).toContain('href="/"')
  })

  it('oculta el mensaje técnico y conserva la referencia', () => {
    const html = renderToStaticMarkup(
      <RouteError
        error={new ApiError('Server Error', { status: 500, traceId: 'abc-1' })}
      />,
    )
    expect(html).toContain('No se pudo cargar la página')
    expect(html).toContain('Reintentar')
    expect(html).toContain('abc-1')
    expect(html).not.toContain('Server Error')
  })
})
