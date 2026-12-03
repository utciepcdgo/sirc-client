import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => vi.fn() }))

async function renderLogin(enabled: string, siteKey = '') {
  vi.resetModules()
  vi.stubEnv('PROD', true)
  vi.stubEnv('VITE_TURNSTILE_ENABLED', enabled)
  vi.stubEnv('VITE_TURNSTILE_SITE_KEY', siteKey)

  const { QueryClient, QueryClientProvider } =
    await import('@tanstack/react-query')
  const { LoginForm } = await import('./login-form')

  const markup = renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <LoginForm redirectTo="/" />
    </QueryClientProvider>,
  )

  return {
    markup,
    submit: markup.match(/<button(?=[^>]*type="submit")[^>]*>/)?.[0],
  }
}

describe('Interruptor de Turnstile en el login', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('permite iniciar sesión sin el widget en una compilación de demo', async () => {
    const { markup, submit } = await renderLogin('false', 'clave-de-prueba')

    expect(markup).not.toContain('id="cf-turnstile"')
    expect(markup).not.toContain(
      'La verificación de seguridad no está disponible',
    )
    expect(submit).toBeDefined()
    expect(submit).not.toMatch(/\sdisabled(?:=|>)/)
  })

  it('sigue exigiendo la verificación por defecto en producción', async () => {
    const { markup, submit } = await renderLogin('')

    expect(markup).toContain('La verificación de seguridad no está disponible')
    expect(submit).toMatch(/\sdisabled(?:=|>)/)
  })

  it('carga el widget si se habilita y espera su token', async () => {
    const { markup, submit } = await renderLogin('true', 'clave-de-prueba')

    expect(markup).toContain('id="cf-turnstile"')
    expect(submit).toMatch(/\sdisabled(?:=|>)/)
  })
})
