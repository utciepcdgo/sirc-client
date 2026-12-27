import { registrationRoleAccess } from '#/features/sirc/lib/candidacy-slots'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'

type Registration = ApplicationDraft['registrations'][number]
type Member = Registration['members'][number]

/** Ordered from least to most advanced; the order defines the minimum. */
export const captureStates = ['missing', 'incomplete', 'complete'] as const
export type CaptureState = (typeof captureStates)[number]

export type RoleCapture = { role: Member['role']; state: CaptureState }

export const captureStateLabels: Record<CaptureState, string> = {
  missing: 'Sin capturar',
  incomplete: 'Datos incompletos',
  complete: 'Datos completos',
}

export function isMemberInformationComplete(member: Member): boolean {
  const details = member.details
  const requiredFields = [
    details?.occupation,
    details?.address_street,
    details?.address_exterior_number,
    details?.address_neighborhood,
    details?.address_municipality_name || details?.address_municipality_id,
    details?.address_state_name,
    details?.residence_started_on,
  ]
  return details !== null && requiredFields.every(Boolean)
}

export function memberCaptureState(member: Member | undefined): CaptureState {
  if (!member) return 'missing'
  return isMemberInformationComplete(member) ? 'complete' : 'incomplete'
}

/** Capture state of each role this account may capture; other roles are omitted. */
export function registrationCapture(
  application: ApplicationDraft,
  registration: Registration,
  process: SircProcess,
): RoleCapture[] {
  return registrationRoleAccess(application, registration, process)
    .filter((access) => access.canCapture)
    .map(({ role }) => ({
      role,
      state: memberCaptureState(
        registration.members.find((member) => member.role === role),
      ),
    }))
}

/**
 * A candidacy is as advanced as its least advanced member, so every candidacy
 * belongs to exactly one state. Null when the account captures none of its roles.
 */
export function lowestCaptureState(
  roles: ReadonlyArray<RoleCapture>,
): CaptureState | null {
  return (
    captureStates.find((state) => roles.some((role) => role.state === state)) ??
    null
  )
}

export function captureProgress(
  application: ApplicationDraft,
  process: SircProcess,
) {
  const roles = application.registrations.flatMap((registration) =>
    registrationCapture(application, registration, process),
  )
  const count = (state: CaptureState) =>
    roles.filter((role) => role.state === state).length

  return {
    expected_people: roles.length,
    captured_people: roles.length - count('missing'),
    incomplete_people: count('incomplete'),
  }
}
