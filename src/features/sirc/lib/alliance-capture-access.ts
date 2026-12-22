import type { SircProcess } from '#/features/sirc/types/context.types'

/** Keep a convenio grant separate from the parties the account can represent directly. */
export function allianceCaptureAccess(
  process: SircProcess,
  allianceId: number,
) {
  const assignments = process.nomination_assignments.filter(
    (assignment) => assignment.alliance_id === allianceId,
  )
  const grants = (process.alliance_capture_grants ?? []).filter(
    (grant) => grant.alliance_id === allianceId,
  )
  const signedPartyIds = new Set(
    assignments.flatMap(
      (assignment) =>
        assignment.alliance_party_ids ?? [assignment.political_party_id],
    ),
  )
  const directlyAccredited = process.political_parties
    .map((party) => party.id)
    .filter((partyId) => signedPartyIds.has(partyId))
  const requiredParties = new Set(
    assignments.map((assignment) => assignment.political_party_id),
  )
  const delegatedPartyIds = new Set(
    grants.map((grant) => grant.political_party_id),
  )
  const presentingPartyIds = new Set(
    grants
      .filter((grant) => grant.can_submit)
      .map((grant) => grant.political_party_id),
  )
  const covers = (parties: Set<number>) =>
    requiredParties.size > 0 &&
    [...requiredParties].every((party) => parties.has(party))

  return {
    canAccessDirectly: directlyAccredited.length > 0,
    hasDelegation: grants.length > 0,
    canCaptureWholeApplication: covers(delegatedPartyIds),
    canSubmitWholeApplication: covers(presentingPartyIds),
    capturePartyIds: new Set([...directlyAccredited, ...delegatedPartyIds]),
  }
}
