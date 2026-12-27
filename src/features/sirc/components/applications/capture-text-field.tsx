import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import {
  fieldAria,
  fieldDescriptionId,
  fieldErrorId,
} from '#/features/sirc/lib/capture-form'

/**
 * Se declara fuera de los formularios: un componente creado durante el render
 * se vuelve a montar con cada cambio de estado y pierde el error del campo.
 */
export function CaptureTextField({
  name,
  value,
  label,
  error,
  required = false,
  digitsOnly = false,
  description,
  onValueChange,
  children,
  ...inputProps
}: {
  name: string
  value: string
  label: string
  error?: string
  digitsOnly?: boolean
  description?: string
  onValueChange: (value: string) => void
  children?: React.ReactNode
} & Omit<
  React.ComponentProps<typeof Input>,
  'id' | 'name' | 'value' | 'onChange' | 'children'
>) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input
        {...inputProps}
        {...fieldAria(name, error, Boolean(description))}
        id={name}
        name={name}
        value={value}
        aria-required={required || undefined}
        spellCheck={false}
        onChange={(event) =>
          onValueChange(
            digitsOnly
              ? event.target.value.replace(/\D/g, '')
              : event.target.value.toLocaleUpperCase('es-MX'),
          )
        }
      />
      {children}
      {description ? (
        <FieldDescription id={fieldDescriptionId(name)}>
          {description}
        </FieldDescription>
      ) : null}
      <FieldError id={fieldErrorId(name)}>{error}</FieldError>
    </Field>
  )
}
