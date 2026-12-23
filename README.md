# SIRC — Registro de Candidaturas

Portal externo para preparar, presentar y dar seguimiento a solicitudes de
registro de candidaturas. Es parte del ecosistema **SII** y adopta su sistema de
diseño; el lado interno (admin y revisores) vive dentro de `sii-client`.

Construido con TanStack Start (Router · Query · Form · Table) y componentes
shadcn en estilo `base-nova` (Base UI). La autoridad de diseño es
[`DESIGN.md`](DESIGN.md); el producto y sus principios, [`PRODUCT.md`](PRODUCT.md).

## Desarrollo local

Usa pnpm (la versión está fijada en `package.json`). Para una instalación
reproducible, el archivo de referencia es `pnpm-lock.yaml`.

```bash
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

Copia la plantilla sólo si aún no tienes un `.env.local`. El origen local en
`VITE_APP_URL` debe incluir el puerto; usa el mismo host para el portal y la
API al probar la sesión.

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

## Despliegue del cliente con Nitro

Compila una copia limpia del release con Node 22.13 o posterior y la versión
de pnpm fijada en el repositorio. Configura estas variables **antes de compilar**
(los valores siguientes son ejemplos):

```ini
VITE_APP_URL=https://sirc.example.org
VITE_API_URL=https://api.example.org
VITE_APP_TITLE=SIRC
VITE_XSRF_COOKIE_NAME=SIRC-XSRF-TOKEN
VITE_TURNSTILE_ENABLED=true
VITE_TURNSTILE_SITE_KEY=clave_publica_del_widget
```

`VITE_APP_URL` es el origen público HTTPS, sin puerto interno.
`VITE_API_URL` apunta a `sii_api` sin el sufijo `/api`.
`VITE_XSRF_COOKIE_NAME` debe coincidir con `SIRC_XSRF_COOKIE` de la API.
`VITE_TURNSTILE_SITE_KEY` es obligatoria si Turnstile está habilitado.
Usa la clave pública de un widget autorizado para el dominio del SIRC y
validado por la API. La clave secreta permanece en `sii_api`.
Si no defines `VITE_TURNSTILE_ENABLED`, se exige la verificación en producción
o cuando hay una clave pública configurada. Recompila después de cambiar
la clave o el interruptor.
No incluyas secretos en variables `VITE_*` ni en el paquete de despliegue.

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

La salida está en `.output/`, incluidas las carpetas `public/` y `server/`.
Si compilas en CI, copia `.output/`, `package.json`, `pnpm-lock.yaml` y
`pnpm-workspace.yaml` a un directorio nuevo del servidor. Instala ahí las
dependencias de producción: el arranque de Sentry las necesita, incluso si no
configuras el DSN.

```bash
pnpm install --prod --frozen-lockfile
NITRO_HOST=127.0.0.1 NITRO_PORT=3101 pnpm start
```

Define el host y puerto internos en el gestor del servicio, no en
`VITE_APP_URL`. Si usas Sentry también en el servidor, entrega
`VITE_SENTRY_DSN` como variable de entorno al iniciar el servicio.
El proxy inverso termina HTTPS y reenvía al puerto interno.

En producción, tras instalar la nueva compilación en el directorio que usa
el servicio, reinicia el portal:

```bash
sudo systemctl restart sirc.service
```

Verifica primero el arranque con `curl -fsS http://127.0.0.1:3101/login`.
Después, en el dominio HTTPS real y con la API del mismo ambiente, verifica
inicio de sesión, CSRF y la carga y consulta privada de documentos. En beta,
usa cuentas de prueba y una API y almacenamiento aislados.

For host-specific presets (Vercel, Netlify, Cloudflare, AWS Lambda, etc.) and tuning, see https://v3.nitro.build/deploy.

### Demo sin Turnstile

Usa una instancia de la API con datos y cuentas de prueba, separada del SII.
En el entorno de esa API configura `TURNSTILE_ENABLED=false`. En el entorno
del cliente de demo, configura `VITE_TURNSTILE_ENABLED=false` y apunta
`VITE_API_URL` a esa instancia antes de recompilar y reiniciar el servicio.
El interruptor del cliente no cambia la validación de la API. No desactives
`TURNSTILE_ENABLED` en la API compartida: también quitaría la verificación
del inicio de sesión del SII.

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
