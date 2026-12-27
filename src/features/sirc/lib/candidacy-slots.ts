import type {
  ApplicationDraft,
  Municipality,
} from '#/features/sirc/types/application.types'
import type {
  SircNominationAssignment,
  SircProcess,
} from '#/features/sirc/types/context.types'
import { allianceCaptureAccess } from '#/features/sirc/lib/alliance-capture-access'

export type CandidacySlot = {
  key: string
  allianceName: string
  electionId: number
  electionName: string
  registrationModality: SircNominationAssignment['registration_modality']
  officeType: SircNominationAssignment['office_type']
  electoralDistrictId: number | null
  municipalityId: number | null
  listPosition: number | null
  territoryName: string
  roles: Array<SircNominationAssignment['member_role']>
}

export type CandidacySlotContext = Pick<
  SircNominationAssignment,
  | 'electoral_contest_id'
  | 'registration_modality'
  | 'office_type'
  | 'electoral_district_id'
  | 'municipality_id'
  | 'list_position'
>

export type RegistrationRoleAccess = {
  role: SircNominationAssignment['member_role']
  canCapture: boolean
  assignedPartyId: number | null
  assignedPartyName: string | null
}

export type RegistrationTerritory = {
  kind: 'district' | 'municipality' | 'state' | 'list'
  label: string
  headName: string | null
  /** Short label for the prominent territory mark, e.g. "Distrito". */
  markLabel: string
  /** Prominent territory value, e.g. "IX", a municipality name, or "Estatal". */
  mark: string
}

export function registrationTerritory(
  registration: ApplicationDraft['registrations'][number],
  process: SircProcess,
  municipalities: Municipality[] = [],
): RegistrationTerritory {
  if (
    registration.election_principle === 'proportional_representation' &&
    registration.list_position !== null &&
    registration.office_type === 'local_deputy'
  ) {
    return {
      kind: 'list',
      label: `Representación proporcional, posición ${registration.list_position}`,
      headName: null,
      markLabel: 'Lista A',
      mark: String(registration.list_position),
    }
  }
  const matchingAssignment = process.nomination_assignments.find(
    (assignment) =>
      assignment.electoral_contest_id === registration.electoral_contest_id &&
      assignment.registration_modality === registration.registration_modality &&
      assignment.office_type === registration.office_type &&
      assignment.electoral_district_id === registration.electoral_district_id &&
      assignment.municipality_id === registration.municipality_id &&
      assignment.list_position === registration.list_position,
  )

  if (registration.electoral_district_id !== null) {
    const district = process.districts.find(
      (item) => item.id === registration.electoral_district_id,
    )
    const districtNumber = district?.roman_numeral ?? district?.number
    const districtName = district?.name ?? matchingAssignment?.district_name

    return {
      kind: 'district',
      label: districtName?.toLocaleLowerCase('es-MX').startsWith('distrito ')
        ? districtName
        : [
            `Distrito ${districtNumber ?? registration.electoral_district_id}`,
            districtName,
          ]
            .filter(Boolean)
            .join(' · '),
      headName: district?.head_name ?? null,
      markLabel: 'Distrito',
      mark: String(districtNumber ?? registration.electoral_district_id),
    }
  }

  if (registration.municipality_id !== null) {
    const municipalityName =
      matchingAssignment?.municipality_name ??
      municipalities.find((item) => item.id === registration.municipality_id)
        ?.name

    return {
      kind: 'municipality',
      label: municipalityName
        ? `Municipio de ${municipalityName}`
        : `Municipio ${registration.municipality_id}`,
      headName: null,
      markLabel: 'Municipio',
      mark: municipalityName ?? `N.º ${registration.municipality_id}`,
    }
  }

  return {
    kind: 'state',
    label: 'Ámbito estatal',
    headName: null,
    markLabel: 'Ámbito',
    mark: 'Estatal',
  }
}

export function registrationActorLabel(
  application: ApplicationDraft,
  process: SircProcess,
): string {
  if (application.alliance_id !== null) {
    const allianceName =
      application.alliance?.name ??
      process.nomination_assignments.find(
        (item) => item.alliance_id === application.alliance_id,
      )?.alliance_name ??
      `n.º ${application.alliance_id}`
    const actorType =
      application.alliance?.type === 'common_candidacy'
        ? 'Candidatura común'
        : 'Coalición'

    return `${actorType} ${allianceName}`
  }

  if (application.political_party_id !== null) {
    const party = process.political_parties.find(
      (item) => item.id === application.political_party_id,
    )

    return `${party?.name ?? `n.º ${application.political_party_id}`}`
  }

  const applicant = process.independent_applicants.find(
    (item) => item.id === application.independent_applicant_id,
  )

  return `Candidatura independiente ${applicant?.applicant_name ?? `n.º ${application.independent_applicant_id}`}`
}

export function allianceAssignmentsForParty(
  process: SircProcess,
  politicalPartyId: number,
): SircNominationAssignment[] {
  const allianceIds = new Set(
    process.nomination_assignments
      .filter(
        (assignment) => assignment.political_party_id === politicalPartyId,
      )
      .map((assignment) => assignment.alliance_id),
  )

  return process.nomination_assignments.filter((assignment) =>
    allianceIds.has(assignment.alliance_id),
  )
}

export function slotCoveredByAlliance(
  assignments: SircNominationAssignment[],
  slot: CandidacySlotContext,
): boolean {
  return allianceAssignmentsForSlot(assignments, slot).length > 0
}

export function allianceAssignmentsForSlot(
  assignments: SircNominationAssignment[],
  slot: CandidacySlotContext,
): SircNominationAssignment[] {
  return assignments.filter(
    (assignment) =>
      assignment.electoral_contest_id === slot.electoral_contest_id &&
      assignment.registration_modality === slot.registration_modality &&
      assignment.office_type === slot.office_type &&
      assignment.electoral_district_id === slot.electoral_district_id &&
      assignment.municipality_id === slot.municipality_id &&
      assignment.list_position === slot.list_position,
  )
}

export function assignedCandidacySlots(
  process: SircProcess,
  politicalPartyId: number | number[],
  allianceId?: number,
): CandidacySlot[] {
  const slots = new Map<string, CandidacySlot>()
  const politicalPartyIds = new Set(
    Array.isArray(politicalPartyId) ? politicalPartyId : [politicalPartyId],
  )

  for (const assignment of process.nomination_assignments) {
    if (
      !politicalPartyIds.has(assignment.political_party_id) ||
      (allianceId !== undefined && assignment.alliance_id !== allianceId)
    )
      continue

    const key = candidacySlotKey(assignment)
    const current = slots.get(key)
    if (current) {
      if (!current.roles.includes(assignment.member_role)) {
        current.roles.push(assignment.member_role)
      }
      continue
    }

    slots.set(key, {
      key,
      allianceName: assignment.alliance_name,
      electionId: assignment.electoral_contest_id,
      electionName: assignment.election_name,
      registrationModality: assignment.registration_modality,
      officeType: assignment.office_type,
      electoralDistrictId: assignment.electoral_district_id,
      municipalityId: assignment.municipality_id,
      listPosition: assignment.list_position,
      territoryName:
        assignment.district_name ??
        assignment.municipality_name ??
        'Ámbito estatal',
      roles: [assignment.member_role],
    })
  }

  return [...slots.values()].sort((left, right) =>
    slotLabel(left).localeCompare(slotLabel(right), 'es-MX', {
      numeric: true,
    }),
  )
}

export function registrationOccupiesSlot(
  registration: ApplicationDraft['registrations'][number],
  slot: CandidacySlot,
): boolean {
  return (
    registration.electoral_contest_id === slot.electionId &&
    registration.registration_modality === slot.registrationModality &&
    registration.office_type === slot.officeType &&
    registration.electoral_district_id === slot.electoralDistrictId &&
    registration.municipality_id === slot.municipalityId &&
    registration.list_position === slot.listPosition
  )
}

export function slotLabel(slot: CandidacySlot): string {
  const position = slot.listPosition ? ` · posición ${slot.listPosition}` : ''
  return `${slot.territoryName} · ${officeLabel(slot.officeType)}${position}`
}

export function officeLabel(value: string): string {
  const labels: Record<string, string> = {
    local_deputy: 'Diputación local',
    municipal_president: 'Presidencia municipal',
    municipal_syndic: 'Sindicatura',
    municipal_councilor: 'Regiduría',
    governor: 'Gubernatura',
  }

  return labels[value] ?? value
}

export function candidacyContextLabel(
  officeType: string,
  principle: string,
  hasDistrict: boolean,
  listPosition: number | null,
): string | undefined {
  if (principle === 'proportional_representation') {
    const position = listPosition ? `, posición ${listPosition}` : ''
    const list = `Representación proporcional${position}`
    return officeType === 'local_deputy'
      ? list
      : `${officeLabel(officeType)} · ${list}`
  }

  return hasDistrict && officeType === 'local_deputy'
    ? undefined
    : officeLabel(officeType)
}

export function roleLabel(value: string): string {
  return value === 'primary' ? 'Propietaria' : 'Suplente'
}

export function registrationRoleAccess(
  application: ApplicationDraft,
  registration: ApplicationDraft['registrations'][number],
  process: SircProcess,
): RegistrationRoleAccess[] {
  const requiredRoles: Array<SircNominationAssignment['member_role']> =
    registration.substitution_target_role
      ? [registration.substitution_target_role]
      : registration.registration_modality === 'gubernatorial_candidacy'
        ? ['primary']
        : ['primary', 'substitute']
  const assignments = process.nomination_assignments.filter(
    (assignment) =>
      !(
        application.alliance_id === null &&
        registration.registration_modality === 'legislative_proportional_list'
      ) &&
      (application.alliance_id === null ||
        assignment.alliance_id === application.alliance_id) &&
      assignment.electoral_contest_id === registration.electoral_contest_id &&
      assignment.registration_modality === registration.registration_modality &&
      assignment.office_type === registration.office_type &&
      assignment.electoral_district_id === registration.electoral_district_id &&
      assignment.municipality_id === registration.municipality_id &&
      assignment.list_position === registration.list_position,
  )

  if (application.alliance_id !== null) {
    const { capturePartyIds } = allianceCaptureAccess(
      process,
      application.alliance_id,
    )

    return requiredRoles.map((role) => {
      const assignment = assignments.find((item) => item.member_role === role)

      return {
        role,
        canCapture:
          assignment !== undefined &&
          capturePartyIds.has(assignment.political_party_id),
        assignedPartyId: assignment?.political_party_id ?? null,
        assignedPartyName: assignment?.political_party_name ?? null,
      }
    })
  }

  if (assignments.length === 0 || application.political_party_id === null) {
    return requiredRoles.map((role) => ({
      role,
      canCapture: true,
      assignedPartyId: null,
      assignedPartyName: null,
    }))
  }

  return requiredRoles.map((role) => {
    const assignment = assignments.find((item) => item.member_role === role)

    return {
      role,
      canCapture:
        assignment?.political_party_id === application.political_party_id,
      assignedPartyId: assignment?.political_party_id ?? null,
      assignedPartyName: assignment?.political_party_name ?? null,
    }
  })
}

function candidacySlotKey(assignment: SircNominationAssignment): string {
  return [
    assignment.alliance_id,
    assignment.electoral_contest_id,
    assignment.registration_modality,
    assignment.office_type,
    assignment.electoral_district_id ?? 0,
    assignment.municipality_id ?? 0,
    assignment.list_position ?? 0,
  ].join(':')
}
