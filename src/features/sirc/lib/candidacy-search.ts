import {
  officeLabel,
  registrationTerritory,
} from '#/features/sirc/lib/candidacy-slots'
import type {
  ApplicationDraft,
  Municipality,
} from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'

type Registration = ApplicationDraft['registrations'][number]

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('es-MX')
}

/**
 * Builds a predicate for the free-text search. Every word must match. Numbers
 * and Roman numerals must equal the district, so that «I» does not return «II».
 */
export function candidacyMatcher(
  query: string,
  process: SircProcess,
  municipalities: Municipality[] = [],
): (registration: Registration, visibleNames: string[]) => boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  const romanNumerals = new Set(
    process.districts.flatMap((district) =>
      district.roman_numeral ? [normalize(district.roman_numeral)] : [],
    ),
  )

  return (registration, visibleNames) => {
    if (words.length === 0) return true

    const territory = registrationTerritory(
      registration,
      process,
      municipalities,
    )
    const district = process.districts.find(
      (item) => item.id === registration.electoral_district_id,
    )
    const text = normalize(
      [
        territory.label,
        territory.headName ?? '',
        officeLabel(registration.office_type),
        ...visibleNames,
      ].join(' '),
    )

    return words.every((word) => {
      if (/^\d+$/.test(word)) {
        return (
          Number(word) === district?.number ||
          Number(word) === registration.list_position
        )
      }
      if (territory.kind === 'district' && romanNumerals.has(word)) {
        return word === normalize(territory.mark)
      }
      return text.includes(word)
    })
  }
}
