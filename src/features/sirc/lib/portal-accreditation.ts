import { createContext, useContext } from 'react'
import type { SircContext } from '#/features/sirc/types/context.types'

export type PortalAccreditation = {
  kind: 'political_party' | 'independent_applicant'
  id: number
  name: string
  logoUrl?: string | null
  acronym?: string | null
}

export function accreditationKey(accreditation: PortalAccreditation) {
  return `${accreditation.kind}:${accreditation.id}`
}

export function portalAccreditations(context: SircContext) {
  const options = new Map<string, PortalAccreditation>()
  for (const assignment of context.assignments) {
    if (assignment.responsibility_role !== 'registration_responsible') continue
    const process = context.processes.find(
      (item) => item.id === assignment.electoral_process_id,
    )
    if (!process) continue

    let option: PortalAccreditation | undefined
    if (assignment.scope_type === 'political_party') {
      const party = process.political_parties.find(
        (item) => item.id === assignment.political_party_id,
      )
      if (party) {
        option = {
          kind: 'political_party',
          id: party.id,
          name: party.name,
          logoUrl: party.logo_url,
          acronym: party.acronym,
        }
      }
    } else if (assignment.scope_type === 'independent_applicant') {
      const applicant = process.independent_applicants.find(
        (item) => item.id === assignment.independent_applicant_id,
      )
      if (applicant) {
        option = {
          kind: 'independent_applicant',
          id: applicant.id,
          name: applicant.applicant_name,
        }
      }
    }
    if (option) options.set(accreditationKey(option), option)
  }
  return [...options.values()].sort((a, b) =>
    a.name.localeCompare(b.name, 'es'),
  )
}

export const PortalAccreditationContext =
  createContext<PortalAccreditation | null>(null)

export function usePortalAccreditation() {
  return useContext(PortalAccreditationContext)
}
