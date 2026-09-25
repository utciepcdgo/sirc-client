import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import { Checkbox } from '#/components/ui/checkbox'
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Spinner } from '#/components/ui/spinner'
import { authMeQueryOptions, login } from '#/features/auth/api/auth.api'
import { loginPayloadSchema } from '#/features/auth/schemas/auth.schemas'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [requestError, setRequestError] = useState<unknown>(null)

  const form = useForm({
    defaultValues: {
      email: '',
      password: '',
      remember: false,
    },
    onSubmit: async ({ value }) => {
      setRequestError(null)

      try {
        const payload = loginPayloadSchema.parse(value)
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
        setRequestError(error)
      }
    },
  })

  return (
    <Card className="w-full max-w-sm overflow-hidden p-0 md:max-w-3xl">
      <CardContent className="grid p-0 md:grid-cols-2">
        <div className="flex flex-col gap-6 p-6 md:p-8">
          <div className="flex flex-col gap-1 text-center">
            <h1 className="text-lg font-semibold text-balance">
              Inicia sesión
            </h1>
            <p className="text-sm text-muted-foreground">
              Accede con tu cuenta institucional.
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
              <ApiErrorAlert error={requestError} />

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
                    value ? undefined : 'Escribe tu contraseña.',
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
            </FieldGroup>
          </form>

          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button
                className="w-full"
                form="login-form"
                type="submit"
                size="lg"
                disabled={isSubmitting}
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
