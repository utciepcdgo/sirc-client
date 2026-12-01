import type { RegistrationDossier } from '#/features/sirc/types/dossier.types'

export type DossierChange = RegistrationDossier['substitution_history'][number]
export type DossierChangeTarget =
  RegistrationDossier['capabilities']['substitution_members'][number]

export function dossierMemberChanges(
  dossier: RegistrationDossier,
  memberId: number,
) {
  const history = dossier.substitution_history
    .filter((change) => change.original_member_id === memberId)
    .sort((a, b) => b.requested_at.localeCompare(a.requested_at) || b.id - a.id)
  const pending = history.find((change) => change.status === 'pending')
  const canStart = !pending && !dossier.substitution
  return {
    pending,
    lastResolved: history.find((change) => change.status !== 'pending'),
    correction: canStart
      ? dossier.capabilities.correction_members.find(
          (member) => member.id === memberId,
        )
      : undefined,
    substitution:
      canStart && dossier.capabilities.can_start_substitution
        ? dossier.capabilities.substitution_members.find(
            (member) => member.id === memberId,
          )
        : undefined,
  }
}

export function dossierCurrentChangeTargets(dossier: RegistrationDossier) {
  const presentedIds = new Set(dossier.members.map((member) => member.id))
  const targets = new Map<number, DossierChangeTarget>()
  const pending = dossier.substitution_history.flatMap((change) =>
    change.status === 'pending' && change.original_member
      ? [change.original_member]
      : [],
  )
  for (const member of [
    ...dossier.capabilities.substitution_members,
    ...dossier.capabilities.correction_members,
    ...pending,
  ]) {
    if (!presentedIds.has(member.id)) targets.set(member.id, member)
  }
  return [...targets.values()]
}
