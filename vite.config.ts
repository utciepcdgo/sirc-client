import { defineConfig, loadEnv } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'

const config = defineConfig(({ command, isPreview, mode }) => {
  const runtimeEnv = loadEnv(mode, process.cwd(), 'VITE_')
  const appUrlValue = runtimeEnv.VITE_APP_URL

  if (!appUrlValue) {
    throw new Error('VITE_APP_URL no está definida en el archivo de entorno.')
  }

  const appUrl = new URL(appUrlValue)
  const isDevelopmentServer = command === 'serve' && !isPreview
  const developmentPort = Number(appUrl.port)

  if (isDevelopmentServer && !developmentPort) {
    throw new Error(
      'VITE_APP_URL debe incluir un puerto explícito para el servidor de desarrollo.',
    )
  }

  return {
    resolve: { tsconfigPaths: true },
    optimizeDeps: {
      include: ['use-sync-external-store/shim/with-selector'],
    },
    server: isDevelopmentServer
      ? { host: appUrl.hostname, port: developmentPort, strictPort: true }
      : undefined,
    preview: {
      host: '127.0.0.1',
      strictPort: true,
    },
    plugins: [
      devtools(),
      ...(isDevelopmentServer ? [canonicalOriginRedirect(appUrl)] : []),
      nitro({
        preset: 'node-server',
        rollupConfig: { external: [/^@sentry\//] },
      }),
      tailwindcss(),
      tanstackStart(),
      viteReact(),
      babel({ presets: [reactCompilerPreset()] }),
    ],
  }
})

function canonicalOriginRedirect(appUrl: URL): Plugin {
  const redirect = (
    request: IncomingMessage,
    response: ServerResponse,
    next: () => void,
  ) => {
    const requestHost = request.headers.host
    const acceptsHtml = request.headers.accept?.includes('text/html')

    if (!requestHost || requestHost === appUrl.host || !acceptsHtml) {
      next()
      return
    }

    const destination = new URL(request.url ?? '/', appUrl)
    response.statusCode = 307
    response.setHeader('Location', destination.toString())
    response.end()
  }

  return {
    name: 'sirc-canonical-origin',
    configureServer(server) {
      server.middlewares.use(redirect)
    },
  }
}

export default config
