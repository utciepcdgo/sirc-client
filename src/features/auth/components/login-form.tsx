import { useEffect, useRef, useState } from 'react'
import { Turnstile } from '@marsidev/react-turnstile'
import { useForm } from '@tanstack/react-form'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import type { TurnstileInstance } from '@marsidev/react-turnstile'

import { Button } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import { Checkbox } from '#/components/ui/checkbox'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Spinner } from '#/components/ui/spinner'
import { env } from '#/env'
import { authMeQueryOptions, login } from '#/features/auth/api/auth.api'
import {
  loginPayloadSchema,
  prepareLoginPayload,
} from '#/features/auth/schemas/auth.schemas'
import { ApiError } from '#/features/sirc/api/client'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [requestError, setRequestError] = useState<unknown>(null)
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const [widgetLoaded, setWidgetLoaded] = useState(false)
  const [verificationError, setVerificationError] = useState<Error | null>(null)
  const turnstile = useRef<TurnstileInstance>(null)
  const verificationRequired =
    env.VITE_TURNSTILE_ENABLED ??
    (import.meta.env.PROD || Boolean(env.VITE_TURNSTILE_SITE_KEY))
  const siteKey = verificationRequired ? env.VITE_TURNSTILE_SITE_KEY : undefined
  const verificationNotConfigured = verificationRequired && !siteKey

  useEffect(() => {
    if (!siteKey || widgetLoaded) return

    const timeout = window.setTimeout(() => {
      setVerificationError(
        new Error(
          'No se pudo cargar la verificación. Para reintentar, hace falta comprobar la conexión y recargar la página.',
        ),
      )
    }, 20_000)

    return () => window.clearTimeout(timeout)
  }, [siteKey, widgetLoaded])

  function resetVerification() {
    setTurnstileToken(null)
    turnstile.current?.reset()
  }

  function reportVerificationProblem(message: string) {
    setTurnstileToken(null)
    setVerificationError(new Error(message))
  }

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
      remember: false,
    },
    onSubmit: async ({ value }) => {
      setRequestError(null)

      try {
        const payload = prepareLoginPayload(value, {
          required: verificationRequired,
          token: turnstileToken,
        })
        if (!payload) return

        setTurnstileToken(null)
        const response = await login(payload)

        if (response.requires_two_factor) {
          await navigate({
            to: '/login/two-factor',
            search: { redirect: redirectTo },
          })
          return
        }

        await queryClient.invalidateQueries({
          queryKey: authMeQueryOptions().queryKey,
        })
        await navigate({ to: redirectTo })
      } catch (error) {
        resetVerification()
        setRequestError(
          error instanceof ApiError &&
            Object.hasOwn(error.validationErrors, 'cf_turnstile_response')
            ? new Error(
                'La verificación de seguridad no se aceptó. Es necesario volver a iniciar sesión.',
              )
            : error,
        )
      }
    },
  })

  return (
    <Card className="w-full max-w-sm overflow-hidden p-0 md:max-w-3xl">
      <CardContent className="grid p-0 md:grid-cols-2">
        <div className="flex flex-col gap-6 p-6 md:p-8">
          <div className="flex flex-col gap-1 text-center">
            <h1 className="text-lg font-semibold text-balance">
              Iniciar sesión
            </h1>
            <p className="text-sm text-muted-foreground">
              Acceso con cuenta institucional.
            </p>
          </div>

          <form
            id="login-form"
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void form.handleSubmit()
            }}
          >
            <FieldGroup>
              <ApiErrorAlert
                error={
                  verificationNotConfigured
                    ? new Error(
                        'La verificación de seguridad no está disponible. Soporte del SIRC puede atender este error.',
                      )
                    : requestError
                }
                title="No se pudo iniciar sesión"
              />

              <form.Field
                name="email"
                validators={{
                  onBlur: ({ value }) => {
                    const result =
                      loginPayloadSchema.shape.email.safeParse(value)
                    return result.success
                      ? undefined
                      : result.error.issues[0]?.message
                  },
                }}
              >
                {(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor={field.name}>
                      Correo electrónico
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      placeholder="correo@ejemplo.com"
                      autoComplete="username"
                      value={field.state.value}
                      aria-invalid={!field.state.meta.isValid}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                    <FieldError>
                      {field.state.meta.errors.map(String).join(', ')}
                    </FieldError>
                  </Field>
                )}
              </form.Field>

              <form.Field
                name="password"
                validators={{
                  onBlur: ({ value }) =>
                    value ? undefined : 'Falta la contraseña.',
                }}
              >
                {(field) => (
                  <Field data-invalid={!field.state.meta.isValid}>
                    <FieldLabel htmlFor={field.name}>Contraseña</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      autoComplete="current-password"
                      value={field.state.value}
                      aria-invalid={!field.state.meta.isValid}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                    <FieldError>
                      {field.state.meta.errors.map(String).join(', ')}
                    </FieldError>
                  </Field>
                )}
              </form.Field>

              <form.Field name="remember">
                {(field) => (
                  <Field orientation="horizontal">
                    <Checkbox
                      id={field.name}
                      checked={field.state.value}
                      onCheckedChange={(checked) =>
                        field.handleChange(checked === true)
                      }
                    />
                    <FieldContent>
                      <FieldLabel htmlFor={field.name}>
                        Mantener la sesión
                      </FieldLabel>
                    </FieldContent>
                  </Field>
                )}
              </form.Field>

              {siteKey ? (
                <Field>
                  <Turnstile
                    ref={turnstile}
                    siteKey={siteKey}
                    options={{
                      action: 'login',
                      appearance: 'interaction-only',
                      language: 'es',
                      responseField: false,
                      size: 'compact',
                    }}
                    onWidgetLoad={() => {
                      setWidgetLoaded(true)
                      setVerificationError(null)
                    }}
                    onSuccess={(token) => {
                      setTurnstileToken(token)
                      setVerificationError(null)
                    }}
                    onExpire={() => setTurnstileToken(null)}
                    onError={() =>
                      reportVerificationProblem(
                        'No se pudo completar la verificación. Recargar la página permite reintentar.',
                      )
                    }
                    onUnsupported={() =>
                      reportVerificationProblem(
                        'Este navegador no admite la verificación. Se necesita otro navegador.',
                      )
                    }
                  />
                  {verificationError ? (
                    <ApiErrorAlert
                      error={verificationError}
                      title="Verificación de seguridad"
                    />
                  ) : (
                    <FieldDescription role="status">
                      {turnstileToken
                        ? 'Verificación completada.'
                        : 'Verificando el acceso…'}
                    </FieldDescription>
                  )}
                </Field>
              ) : null}
            </FieldGroup>
          </form>

          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button
                className="w-full"
                form="login-form"
                type="submit"
                size="lg"
                disabled={
                  isSubmitting || (verificationRequired && !turnstileToken)
                }
              >
                {isSubmitting ? <Spinner data-icon="inline-start" /> : null}
                {isSubmitting ? 'Iniciando sesión…' : 'Iniciar sesión'}
              </Button>
            )}
          </form.Subscribe>
        </div>

        <div className="relative hidden bg-muted md:block">
          <img
            src="/bg_iepc_light.jpeg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
      </CardContent>
    </Card>
  )
}
