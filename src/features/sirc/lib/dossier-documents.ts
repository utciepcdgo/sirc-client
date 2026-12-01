import { roleLabel } from '#/features/sirc/lib/candidacy-slots'
import type { RegistrationDossier } from '#/features/sirc/types/dossier.types'

type DossierDocument = RegistrationDossier['application_documents'][number]
const documentLabels = new Map(
  Object.entries({
    signed_registration_request: 'Solicitud de registro (Formato 1)',
    candidate_application_form: 'Aceptación de la candidatura (Formato 2)',
    statutory_selection_certificate: 'Selección estatutaria',
    birth_certificate: 'Acta de nacimiento',
    voter_credential: 'Credencial para votar',
    residence_evidence: 'Constancia de residencia',
    truth_declaration_form_3: 'Carta bajo protesta de decir verdad (Formato 3)',
    definitive_separation_certificate: 'Constancia de separación definitiva',
    rnoa_certificate: 'Certificado de no inscripción en el RNOA',
    eight_of_eight_form_5: 'Formato 8 de 8 contra la violencia (Formato 5)',
    consecutive_election_evidence:
      'Manifestación de elección consecutiva (Formato 4)',
    pre_campaign_expense_report: 'Acreditación de gastos de precampaña',
    ine_snr_application: 'Solicitud del SNR del INE',
    ballot_photo: 'Fotografía para la boleta',
    women_network_consent_form_6: 'Adhesión a la Red de Candidatas (Formato 6)',
    disability_medical_certificate: 'Certificado o diagnóstico médico',
    disability_declaration_form_10:
      'Carta bajo protesta por discapacidad (Formato 10)',
    sexual_diversity_declaration_form_11:
      'Autoadscripción de diversidad sexual (Formato 11)',
    migrant_declaration_form_12: 'Autoadscripción migrante (Formato 12)',
    consular_registration: 'Matrícula consular',
    durango_domicile_certificate: 'Constancia de domicilio en Durango',
    mexican_nationality_certificate: 'Certificado de nacionalidad mexicana',
    indigenous_declaration_form_13: 'Autoadscripción indígena (Formato 13)',
    indigenous_qualified_affiliation_certificate:
      'Constancia de adscripción calificada indígena',
    independent_registration_request_form_7:
      'Solicitud de registro de candidatura independiente (Formato 7)',
    independent_eligibility_declaration_form_8:
      'Declaración de elegibilidad e incompatibilidades (Formato 8)',
    independent_fiscalization_consent_form_9:
      'Conformidad para fiscalización bancaria (Formato 9)',
    electoral_platform: 'Plataforma electoral',
    electoral_platform_registration_certificate:
      'Constancia de registro de la plataforma electoral',
    ine_snr_registration: 'Constancia de registro en el SNR del INE',
    citizen_support_finance_reports:
      'Informes de ingresos y gastos del apoyo ciudadano',
    independent_emblem: 'Emblema de la candidatura independiente',
    personal_data_consent: 'Consentimiento para el uso de datos personales',
    curp_certificate: 'Constancia de CURP',
    affirmative_action_evidence: 'Acreditación de medida compensatoria',
    agreement_or_authorization: 'Convenio o autorización',
    other: 'Documentación complementaria',
  }),
)

export function documentTypeLabel({
  label,
  type,
}: Pick<DossierDocument, 'label' | 'type'>) {
  const configured = label?.trim()
  if (configured && configured !== type) return configured
  return documentLabels.get(type) ?? 'Documento adjunto'
}

type Member = RegistrationDossier['members'][number]
type DocumentSources = Pick<
  RegistrationDossier,
  'application_documents' | 'registration_documents' | 'submitted_snapshot'
> & {
  members: Array<
    Pick<Member, 'id' | 'role' | 'documents'> & {
      person: Pick<Member['person'], 'full_name'>
    }
  >
}

export function groupReceivedDocuments(dossier: DocumentSources) {
  const seen = new Set<number>()
  const groups: Array<{
    id: string
    label: string
    documents: DossierDocument[]
  }> = []

  function add(id: string, label: string, documents: DossierDocument[]) {
    const ready = documents.filter((document) => {
      if (document.status !== 'ready' || seen.has(document.id)) return false
      seen.add(document.id)
      return true
    })
    if (ready.length > 0) {
      groups.push({
        id,
        label,
        documents: ready.sort((left, right) =>
          left.name.localeCompare(right.name, 'es-MX'),
        ),
      })
    }
  }

  const submittedNames = new Map(
    dossier.submitted_snapshot?.members.map(({ id, person }) => [
      id,
      person?.full_name,
    ]),
  )
  for (const member of dossier.members) {
    const name = submittedNames.get(member.id) ?? member.person.full_name
    add(
      `member-${member.id}`,
      `${roleLabel(member.role)}: ${name}`,
      member.documents,
    )
  }
  add(
    'registration',
    'Documentos de la fórmula',
    dossier.registration_documents,
  )
  add('application', 'Anexos de la solicitud', dossier.application_documents)

  return groups
}
