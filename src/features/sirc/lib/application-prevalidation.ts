import {
  candidacyContextLabel,
  registrationTerritory,
  roleLabel,
} from '#/features/sirc/lib/candidacy-slots'
import type {
  ApplicationDraft,
  ApplicationPrevalidation,
} from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'

const candidateFieldNames: Record<string, string> = {
  occupation: 'la ocupación',
  residence_condition: 'la condición de residencia',
  address_street: 'la calle',
  address_neighborhood: 'la colonia o localidad',
  address_state_name: 'la entidad federativa',
  address_country_code: 'el país',
  residence_started_on: 'la fecha de inicio de residencia',
}

export function prevalidationIssueMessage(
  issue: ApplicationPrevalidation['issues'][number],
  registrations: ApplicationDraft['registrations'],
  process: SircProcess | undefined,
): string {
  const segments = issue.path.split('.')
  const [scope, registrationId, section, memberRole] = segments
  const registration =
    scope === 'registrations'
      ? registrations.find((item) => String(item.id) === registrationId)
      : undefined
  const role =
    section === 'members' &&
    (memberRole === 'primary' || memberRole === 'substitute')
      ? roleLabel(memberRole)
      : undefined

  const location =
    registration?.election_principle === 'proportional_representation'
      ? candidacyContextLabel(
          registration.office_type,
          registration.election_principle,
          false,
          registration.list_position,
        )
      : registration && process
        ? registrationTerritory(registration, process).label
        : undefined

  const context = [location, role].filter(Boolean).join(' · ')
  const field = segments.at(-1) ?? ''
  const message =
    issue.code === 'CANDIDATE_FIELD_REQUIRED'
      ? `Falta ${candidateFieldNames[field] ?? 'un campo obligatorio'}.`
      : issue.message

  return context ? `${context}: ${message}` : message
}
