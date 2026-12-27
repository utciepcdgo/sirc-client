import { useQuery } from '@tanstack/react-query'
import { Field, FieldLabel, FieldError } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxList,
  ComboboxItem,
} from '#/components/ui/combobox'
import {
  civilGeographyQueryOptions,
  findCivilState,
  normalizePlace,
} from '#/features/sirc/lib/civil-geography'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import { fieldAria, fieldErrorId } from '#/features/sirc/lib/capture-form'

export type PlaceField = {
  name: string
  state: { value: string; meta: { errors: unknown[]; isValid: boolean } }
  handleChange: (value: string) => void
  handleBlur: () => void
}

function PlaceInput({
  field,
  label,
  options,
  loading,
  disabled,
  free,
  error = field.state.meta.errors.map(String).at(0),
  onChange,
}: {
  field: PlaceField
  label: string
  options: string[]
  loading: boolean
  disabled?: boolean
  free?: boolean
  error?: string
  onChange: (value: string) => void
}) {
  const selected =
    options.find(
      (name) => normalizePlace(name) === normalizePlace(field.state.value),
    ) ?? field.state.value
  return (
    <Field data-disabled={disabled} data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      {free ? (
        <Input
          id={field.name}
          value={field.state.value}
          onBlur={field.handleBlur}
          {...fieldAria(field.name, error)}
          onChange={(event) =>
            onChange(event.target.value.toLocaleUpperCase('es-MX'))
          }
        />
      ) : (
        <Combobox
          items={options}
          value={selected || null}
          onValueChange={(value) => onChange(value ?? '')}
          autoHighlight
        >
          <ComboboxInput
            id={field.name}
            className="w-full"
            disabled={disabled || loading}
            {...fieldAria(field.name, error)}
            onBlur={field.handleBlur}
            placeholder={
              loading
                ? 'Cargando opciones…'
                : disabled
                  ? 'Falta seleccionar el estado'
                  : 'Buscar'
            }
            triggerLabel={'Mostrar ' + label.toLowerCase()}
          />
          <ComboboxContent>
            <ComboboxEmpty>Sin coincidencias.</ComboboxEmpty>
            <ComboboxList>
              {(name: string) => (
                <ComboboxItem key={name} value={name}>
                  {name}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      )}
      <FieldError id={fieldErrorId(field.name)}>{error}</FieldError>
    </Field>
  )
}

export function CivilPlaceFields({
  stateField,
  municipalityField,
  foreign = false,
  residence = false,
  stateError,
  municipalityError,
  onStateChange,
}: {
  stateField: PlaceField
  municipalityField: PlaceField
  foreign?: boolean
  residence?: boolean
  stateError?: string
  municipalityError?: string
  onStateChange?: () => void
}) {
  const query = useQuery({ ...civilGeographyQueryOptions(), enabled: !foreign })
  const states = query.data ?? []
  const state = findCivilState(states, stateField.state.value)
  return (
    <>
      {!foreign && query.error ? (
        <ApiErrorAlert
          error={query.error}
          title="No se cargó el catálogo de estados y municipios"
        />
      ) : null}
      <PlaceInput
        field={stateField}
        error={stateError}
        label={
          foreign
            ? 'Estado, provincia o departamento'
            : residence
              ? 'Estado de residencia'
              : 'Estado de nacimiento'
        }
        free={foreign}
        options={states.map((item) => item.name)}
        loading={!foreign && query.isPending}
        onChange={(value) => {
          if (value !== stateField.state.value) {
            stateField.handleChange(value)
            if (!foreign) municipalityField.handleChange('')
            onStateChange?.()
          }
        }}
      />
      <PlaceInput
        field={municipalityField}
        error={municipalityError}
        label={
          foreign
            ? 'Ciudad o localidad'
            : residence
              ? 'Municipio de residencia'
              : state?.code === '09'
                ? 'Alcaldía de nacimiento'
                : 'Municipio de nacimiento'
        }
        free={foreign}
        options={state?.municipalities ?? []}
        loading={!foreign && query.isPending}
        disabled={!foreign && !state}
        onChange={municipalityField.handleChange}
      />
    </>
  )
}
