import { allianceCaptureAccess } from '#/features/sirc/lib/alliance-capture-access'
import type { AuthUser } from '#/features/auth/types/auth.types'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'

/** What the account may do with an application at the current process stage. */
export function applicationCaptureAccess(
  application: ApplicationDraft,
  process: SircProcess | undefined,
  user: Pick<AuthUser, 'roles' | 'permissions'>,
) {
  const alliance =
    process && application.alliance_id !== null
      ? allianceCaptureAccess(process, application.alliance_id)
      : undefined
  const managesProcess =
    user.roles.includes('admin') ||
    user.permissions.includes('sirc-process-manage')
  const hasDirectAccess =
    application.alliance_id === null ||
    managesProcess ||
    alliance?.canAccessDirectly === true
  const isSubstitution = application.registrations.some(
    (registration) => registration.registration_type === 'substitution',
  )
  const isIndividualSubstitution = application.registrations.some(
    (registration) => registration.substitution_target_role != null,
  )
  const canUseExceptionalWindow = isSubstitution && !isIndividualSubstitution
  const canEdit =
    application.status === 'draft' &&
    (hasDirectAccess ||
      (application.channel === 'online' &&
        alliance?.hasDelegation === true &&
        !isSubstitution)) &&
    (process?.status === 'open' ||
      (isSubstitution
        ? canUseExceptionalWindow && process?.status === 'closed'
        : process?.status === 'configured'))

  return {
    alliance,
    hasDirectAccess,
    isSubstitution,
    canUseExceptionalWindow,
    canEdit,
  }
}
