import type { RegistrationApplication } from '#/features/sirc/types/application.types'
import type { SircContext } from '#/features/sirc/types/context.types'

type Process = SircContext['processes'][number]
type ActorApplication = Pick<
  RegistrationApplication,
  | 'political_party_id'
  | 'alliance_id'
  | 'independent_applicant_id'
  | 'alliance'
>
export type PartyEmblem = {
  id: number
  name: string
  acronym?: string | null
  logoUrl?: string | null
}
export type RegistrationActor = {
  name: string
  type: string
  parties: PartyEmblem[]
  jointEmblem?: { acronym?: string | null; logoUrl?: string | null }
}

export function commonCandidacyActor(candidacy: {
  name: string
  acronym?: string | null
  emblem_url?: string | null
}): RegistrationActor {
  return {
    name: candidacy.name,
    type: 'Candidatura común',
    parties: [],
    jointEmblem: { acronym: candidacy.acronym, logoUrl: candidacy.emblem_url },
  }
}

export function registrationActor(
  application: ActorApplication,
  process?: Process,
): RegistrationActor {
  if (application.political_party_id !== null) {
    const party = process?.political_parties.find(
      (item) => item.id === application.political_party_id,
    )

    return {
      name:
        party?.name ?? `Partido político n.º ${application.political_party_id}`,
      type: 'Partido político',
      parties: party
        ? [
            {
              id: party.id,
              name: party.name,
              acronym: party.acronym,
              logoUrl: party.logo_url,
            },
          ]
        : [],
    }
  }

  if (application.alliance_id !== null) {
    if (application.alliance?.type === 'common_candidacy') {
      return commonCandidacyActor(application.alliance)
    }

    const commonCandidacy = process?.common_candidacies?.find(
      (item) => item.id === application.alliance_id,
    )
    if (commonCandidacy && !application.alliance) {
      return commonCandidacyActor(commonCandidacy)
    }

    const assignments =
      process?.nomination_assignments.filter(
        (item) => item.alliance_id === application.alliance_id,
      ) ?? []
    const allianceName =
      application.alliance?.name ?? assignments.at(0)?.alliance_name

    return {
      name: allianceName ?? `Convenio n.º ${application.alliance_id}`,
      type: allianceTypeLabel(application.alliance?.type),
      parties: uniqueParties(assignments),
    }
  }

  const independentApplicant = process?.independent_applicants.find(
    (item) => item.id === application.independent_applicant_id,
  )

  return {
    name:
      independentApplicant?.applicant_name ??
      `Candidatura independiente n.º ${application.independent_applicant_id}`,
    type: 'Candidatura independiente',
    parties: [],
  }
}

export function commonRegistrationActor(
  applications: ReadonlyArray<ActorApplication & { electoral_process_id: number }>,
  processes: ReadonlyArray<Process>,
) {
  const first = applications.at(0)
  if (!first) return undefined
  if (
    !applications.every(
      (item) =>
        item.electoral_process_id === first.electoral_process_id &&
        item.political_party_id === first.political_party_id &&
        item.alliance_id === first.alliance_id &&
        item.independent_applicant_id === first.independent_applicant_id,
    )
  ) {
    return undefined
  }

  return registrationActor(
    first,
    processes.find((process) => process.id === first.electoral_process_id),
  )
}

function uniqueParties(
  assignments: Process['nomination_assignments'],
): PartyEmblem[] {
  return [
    ...new Map(
      assignments.map((assignment) => [
        assignment.political_party_id,
        {
          id: assignment.political_party_id,
          name: assignment.political_party_name,
          acronym: assignment.political_party_acronym,
          logoUrl: assignment.political_party_logo_url,
        },
      ]),
    ).values(),
  ]
}

function allianceTypeLabel(type?: string): string {
  if (type) return 'Coalición'
  return 'Convenio'
}
