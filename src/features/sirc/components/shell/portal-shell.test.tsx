import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type * as AvatarComponents from '#/components/ui/avatar'
import { authUserSchema } from '#/features/auth/schemas/auth.schemas'
import { sircProcessSchema } from '#/features/sirc/schemas/context.schemas'
import { PortalShell } from './portal-shell'

vi.mock('#/components/ui/avatar', async (importOriginal) => ({
  ...(await importOriginal<typeof AvatarComponents>()),
  // The shadcn primitive waits for the image to load on the client.
  AvatarImage: (props: React.ComponentProps<'img'>) => <img {...props} />,
}))

vi.mock('#/env', () => ({
  env: {
    VITE_API_URL: 'http://127.0.0.1:8000',
    VITE_XSRF_COOKIE_NAME: 'XSRF-TOKEN',
  },
}))

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    to,
    preload: _preload,
    ...props
  }: React.ComponentProps<'a'> & { to: string; preload?: string }) => (
    <a href={to} {...props} />
  ),
  Outlet: () => <p>Contenido del portal</p>,
  useNavigate: () => vi.fn(),
  useRouterState: () => '/',
}))

function renderPortal(status: string, accreditedPartyIds: number[] = []) {
  const user = authUserSchema.parse({
    id: 1,
    name: 'Usuario registrado',
    email: 'usuario@example.test',
  })
  const process = sircProcessSchema.parse({
    id: 2,
    code: 'PEL-2027',
    name: 'Proceso Local',
    status,
    timezone: 'America/Mexico_City',
    election_date: '2027-06-06',
    registration_opens_at: '2027-03-17T00:00:00-06:00',
    registration_closes_at: '2027-03-30T23:59:59-06:00',
    political_parties: [
      { id: 7, name: 'Partido acreditado', logo_url: '/partido-7.svg' },
      { id: 8, name: 'Otro partido', logo_url: '/partido-8.svg' },
    ],
    independent_applicants: [],
    districts: [],
  })
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <PortalShell
        user={user}
        context={{
          assignments: accreditedPartyIds.map((political_party_id) => ({
            id: political_party_id,
            electoral_process_id: process.id,
            scope_type: 'political_party',
            responsibility_role: 'registration_responsible',
            political_party_id,
          })),
          processes: [process],
        }}
      />
    </QueryClientProvider>,
  )
}

describe('plazo en la barra lateral del portal', () => {
  it('coloca el widget en el pie de la barra lateral izquierda, antes del usuario', () => {
    const html = renderPortal('configured')
    expect(html).toContain('data-side="left"')
    expect(html).not.toContain('data-side="right"')
    expect(html.indexOf('data-slot="sidebar"')).toBeLessThan(
      html.indexOf('data-slot="sidebar-inset"'),
    )
    const footer = html.indexOf('data-slot="sidebar-footer"')
    const clock = html.indexOf('Plazo de registro', footer)
    const user = html.indexOf('Usuario registrado', footer)
    expect(footer).toBeGreaterThan(-1)
    expect(clock).toBeGreaterThan(footer)
    expect(user).toBeGreaterThan(clock)
    // SSR does not render time-dependent numbers that could cause a hydration mismatch.
    expect(html).not.toContain('role="timer"')
  })

  it('tras el cierre muestra el estado sin mantener ninguna cuenta regresiva', () => {
    const html = renderPortal('closed')
    expect(html).toContain('Registro cerrado')
    expect(html).not.toContain('role="timer"')
  })
})

describe('avatar de la cuenta', () => {
  it('usa el emblema del partido acreditado en el menú de usuario', () => {
    const html = renderPortal('configured', [7])
    const footer = html.slice(
      html.indexOf('data-slot="sidebar-footer"'),
      html.indexOf('data-slot="sidebar-inset"'),
    )
    expect(footer).toContain('src="/partido-7.svg"')
    expect(footer).not.toContain('src="/partido-8.svg"')
  })

  it.each([[], [7, 8]])(
    'no asigna un emblema cuando no hay un único partido acreditado (%j)',
    (...accreditedPartyIds) => {
      const html = renderPortal('configured', accreditedPartyIds)
      const footer = html.slice(
        html.indexOf('data-slot="sidebar-footer"'),
        html.indexOf('data-slot="sidebar-inset"'),
      )
      expect(footer).not.toContain('src="/partido-')
      expect(footer).toContain('data-slot="avatar-fallback"')
    },
  )
})
