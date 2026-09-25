# SIRC — Registro de Candidaturas

Portal externo para preparar, presentar y dar seguimiento a solicitudes de
registro de candidaturas. Es parte del ecosistema **SII** y adopta su sistema de
diseño; el lado interno (admin y revisores) vive dentro de `sii-client`.

Construido con TanStack Start (Router · Query · Form · Table) y componentes
shadcn en estilo `base-nova` (Base UI). La autoridad de diseño es
[`DESIGN.md`](DESIGN.md); el producto y sus principios, [`PRODUCT.md`](PRODUCT.md).

# Getting Started

To run this application:

```bash
npm install
npm run dev
```

# Building For Production

To build this application for production:

```bash
npm run build
```

## Sistema de diseño (shell y color)

El portal se alinea con `sii-client`. La fuente de verdad es [`DESIGN.md`](DESIGN.md);
esta sección resume las convenciones operativas.

### Shell (navegación)

La experiencia autenticada usa un **sidebar colapsable a icono**, no una barra
superior. El shell vive en
[`src/features/sirc/components/shell/portal-shell.tsx`](src/features/sirc/components/shell/portal-shell.tsx):

- `SidebarProvider` › `AppSidebar` (`SidebarHeader` con la marca SIRC ·
  `SidebarContent` con la navegación · `SidebarFooter` con el menú de usuario) ›
  `SidebarInset` (barra superior con `SidebarTrigger`, proceso activo y
  `ThemeToggle`) › `main` con la transición de página.
- Envuelve todo en `TooltipProvider` (los enlaces muestran tooltip al colapsar).
- Los enlaces de navegación usan el `Link` de TanStack a través del prop
  **`render`** de `SidebarMenuButton` (patrón Base UI, **no** `asChild` de Radix).
  El estado activo se calcula con `useRouterState` y se pasa como `isActive`.
- El menú de usuario es `Avatar` + `DropdownMenu`. ⚠️ En Base UI,
  `DropdownMenuLabel` debe ir dentro de un `DropdownMenuGroup`.
- El contenido dinámico **usa todo el ancho** del inset; los formularios y
  tarjetas acotan su propia medida donde conviene.
- Las pantallas de sesión (login, 2FA, sin-acceso) usan `AuthStage`: fondo
  `muted`, logotipo como ancla superior y entrada animada.

### Marca (logotipos)

Los assets viven en `public/` y se usan igual que en `sii-client`:
`logo.svg` en la cabecera del sidebar, `logo.png` sobre la tarjeta en `AuthStage`
(`dark:invert`), y `bg_iepc_light.jpeg` como panel lateral del login en escritorio.

### Color y tokens

Los tokens (OKLCH) se portan de `sii-client` en
[`src/styles.css`](src/styles.css), incluido el sistema configurable por
atributos `data-*` (`data-site-font-size`, `data-base-color`, `data-accent-color`).

- **Neutro por defecto** (tinta sobre papel); el color es **funcional**: rojo
  `destructive` para lo peligroso y un **acento configurable** para resaltar.
- **El color nunca es la única señal de estado.** Combínalo siempre con icono,
  texto y forma (contraste AA y daltonismo).
- **Chips de estado**: tinte suave `border-<tono>-500/30 bg-<tono>-500/10
text-<tono>-700 dark:text-<tono>-400` sobre `Badge variant="outline"`. El color
  comunica _sentimiento_; el icono y la etiqueta, _identidad_. Fuente única:
  [`src/features/sirc/lib/application-status.tsx`](src/features/sirc/lib/application-status.tsx).
- **Radio base 10px** (`--radius: 0.625rem`). Superficies planas; sombra sutil
  solo en elementos flotantes (popover, menú, sidebar flotante).

## Styling

This project uses [Tailwind CSS](https://tailwindcss.com/) for styling.

### Removing Tailwind CSS

If you prefer not to use Tailwind CSS:

1. Remove the demo pages in `src/routes/demo/`
2. Replace the Tailwind import in `src/styles.css` with your own styles
3. Remove `tailwindcss()` from the plugins array in `vite.config.ts`
4. Remove `@tailwindcss/vite` and `tailwindcss` from `package.json`

## Linting & Formatting

This project uses [eslint](https://eslint.org/) and [prettier](https://prettier.io/) for linting and formatting. Eslint is configured using [tanstack/eslint-config](https://tanstack.com/config/latest/docs/eslint). The following scripts are available:

```bash
npm run lint
npm run format
npm run check
```

## Deploy with Nitro

This project uses Nitro as a generic server adapter, so it can run on any Node-compatible host.

```bash
npm run build
node dist/server/index.mjs
```

The build output is a self-contained Node server. To deploy, push the `dist/` directory to your host (Render, Fly.io, your own VPS, etc.) and run the server command above.

For host-specific presets (Vercel, Netlify, Cloudflare, AWS Lambda, etc.) and tuning, see https://v3.nitro.build/deploy.

## Shadcn

Los componentes usan [shadcn](https://ui.shadcn.com/) en estilo **`base-nova`**
(sobre Base UI), configurado en `components.json`. Al agregar componentes,
**declina** sobreescribir los existentes para no perder ajustes locales:

```bash
pnpm dlx shadcn@latest add <componente>
```

## T3Env

- You can use T3Env to add type safety to your environment variables.
- Add Environment variables to the `src/env.mjs` file.
- Use the environment variables in your code.

### Usage

```ts
import { env } from '#/env'

console.log(env.VITE_APP_TITLE)
```

## Routing

This project uses [TanStack Router](https://tanstack.com/router) with file-based routing. Routes are managed as files in `src/routes`.

### Adding A Route

To add a new route to your application just add a new file in the `./src/routes` directory.

TanStack will automatically generate the content of the route file for you.

Now that you have two routes you can use a `Link` component to navigate between them.

### Adding Links

To use SPA (Single Page Application) navigation you will need to import the `Link` component from `@tanstack/react-router`.

```tsx
import { Link } from '@tanstack/react-router'
```

Then anywhere in your JSX you can use it like so:

```tsx
<Link to="/about">About</Link>
```

This will create a link that will navigate to the `/about` route.

More information on the `Link` component can be found in the [Link documentation](https://tanstack.com/router/v1/docs/framework/react/api/router/linkComponent).

### Using A Layout

In the File Based Routing setup the layout is located in `src/routes/__root.tsx`. Anything you add to the root route will appear in all the routes. The route content will appear in the JSX where you render `{children}` in the `shellComponent`.

Here is an example layout that includes a header:

```tsx
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'My App' },
    ],
  }),
  shellComponent: ({ children }) => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <header>
          <nav>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
          </nav>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  ),
})
```

More information on layouts can be found in the [Layouts documentation](https://tanstack.com/router/latest/docs/framework/react/guide/routing-concepts#layouts).

## Server Functions

TanStack Start provides server functions that allow you to write server-side code that seamlessly integrates with your client components.

```tsx
import { createServerFn } from '@tanstack/react-start'

const getServerTime = createServerFn({
  method: 'GET',
}).handler(async () => {
  return new Date().toISOString()
})

// Use in a component
function MyComponent() {
  const [time, setTime] = useState('')

  useEffect(() => {
    getServerTime().then(setTime)
  }, [])

  return <div>Server time: {time}</div>
}
```

## API Routes

You can create API routes by using the `server` property in your route definitions:

```tsx
import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'

export const Route = createFileRoute('/api/hello')({
  server: {
    handlers: {
      GET: () => json({ message: 'Hello, World!' }),
    },
  },
})
```

## Data Fetching

There are multiple ways to fetch data in your application. You can use TanStack Query to fetch data from a server. But you can also use the `loader` functionality built into TanStack Router to load the data for a route before it's rendered.

For example:

```tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/people')({
  loader: async () => {
    const response = await fetch('https://swapi.dev/api/people')
    return response.json()
  },
  component: PeopleComponent,
})

function PeopleComponent() {
  const data = Route.useLoaderData()
  return (
    <ul>
      {data.results.map((person) => (
        <li key={person.name}>{person.name}</li>
      ))}
    </ul>
  )
}
```

Loaders simplify your data fetching logic dramatically. Check out more information in the [Loader documentation](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading#loader-parameters).

# Learn More

You can learn more about all of the offerings from TanStack in the [TanStack documentation](https://tanstack.com).

For TanStack Start specific documentation, visit [TanStack Start](https://tanstack.com/start).
