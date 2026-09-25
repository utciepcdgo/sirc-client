import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Spinner } from '#/components/ui/spinner'
import {
  authMeQueryOptions,
  completeTwoFactor,
} from '#/features/auth/api/auth.api'
import { twoFactorPayloadSchema } from '#/features/auth/schemas/auth.schemas'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'

export function TwoFactorForm({ redirectTo }: { redirectTo: string }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [requestError, setRequestError] = useState<unknown>(null)

  const form = useForm({
    defaultValues: {
      code: '',
    },
    onSubmit: async ({ value }) => {
      setRequestError(null)

      try {
        const payload = twoFactorPayloadSchema.parse(value)
        await completeTwoFactor(payload)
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
    <Card className="w-full max-w-sm">
      <CardHeader className="border-b py-5 text-center">
        <CardTitle className="text-lg font-semibold text-balance">
          Verificación en dos fases
        </CardTitle>
        <CardDescription>
          Ingresa el código de tu aplicación de autenticación.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="two-factor-form"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <FieldGroup>
            <ApiErrorAlert error={requestError} />

            <form.Field
              name="code"
              validators={{
                onBlur: ({ value }) => {
                  const result =
                    twoFactorPayloadSchema.shape.code.safeParse(value)
                  return result.success
                    ? undefined
                    : result.error.issues[0]?.message
                },
              }}
            >
              {(field) => (
                <Field data-invalid={!field.state.meta.isValid}>
                  <FieldLabel htmlFor={field.name}>
                    Código de autenticación
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    value={field.state.value}
                    aria-invalid={!field.state.meta.isValid}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                  />
                  <FieldError>
                    {field.state.meta.errors.map(String).join(', ')}
                  </FieldError>
                </Field>
              )}
            </form.Field>
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button
              className="w-full"
              form="two-factor-form"
              type="submit"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? <Spinner data-icon="inline-start" /> : null}
              {isSubmitting ? 'Validando…' : 'Continuar'}
            </Button>
          )}
        </form.Subscribe>
      </CardFooter>
    </Card>
  )
}
