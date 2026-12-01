import type { ApplicationCompliance } from '#/features/sirc/types/application.types'

type ComplianceEntries = Pick<ApplicationCompliance, 'parity' | 'affirmative_actions'>
type ElectionGroup = {
  type: string
  parity: ComplianceEntries['parity']
  measures: ComplianceEntries['affirmative_actions']
}

export function groupComplianceByElection(summary: ComplianceEntries) {
  const groups = new Map<string, ElectionGroup>()

  function group(type: string) {
    let entry = groups.get(type)
    if (!entry) {
      entry = { type, parity: [], measures: [] }
      groups.set(type, entry)
    }
    return entry
  }

  for (const item of summary.parity) group(item.election_type).parity.push(item)
  for (const item of summary.affirmative_actions) {
    group(item.election_type).measures.push(item)
  }

  return [...groups.values()]
}

export function parityPartyLabel(
  item: Pick<ComplianceEntries['parity'][number], 'political_party_id' | 'political_party_name'>,
  directPartyId: number | null,
) {
  return directPartyId !== null && item.political_party_id === directPartyId
    ? undefined
    : item.political_party_name
}
