import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '#/components/ui/combobox'
import type { Country } from '#/features/sirc/types/application.types'

export function CountryCombobox({
  countries,
  describedBy,
  id,
  invalid,
  loading,
  onValueChange,
  value,
}: {
  countries: Country[]
  describedBy?: string
  id: string
  invalid: boolean
  loading: boolean
  onValueChange: (value: string) => void
  value: string
}) {
  const selectedCountry =
    countries.find((country) => String(country.id) === value) ?? null

  return (
    <Combobox
      items={countries}
      value={selectedCountry}
      onValueChange={(country) =>
        onValueChange(country ? String(country.id) : '')
      }
      itemToStringLabel={(country) => country.name}
      itemToStringValue={(country) => String(country.id)}
      isItemEqualToValue={(country, selected) => country.id === selected.id}
      autoHighlight
    >
      <ComboboxInput
        id={id}
        className="w-full"
        placeholder={loading ? 'Cargando países…' : 'Buscar país'}
        triggerLabel="Mostrar países"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        autoComplete="country-name"
        disabled={loading}
      />
      <ComboboxContent>
        <ComboboxEmpty>No hay países que coincidan con la búsqueda.</ComboboxEmpty>
        <ComboboxList>
          {(country: Country) => (
            <ComboboxItem key={country.id} value={country}>
              {country.name}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
