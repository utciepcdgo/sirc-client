import { applicationCaptureAccess } from '#/features/sirc/lib/application-capture-access'
import { captureProgress } from '#/features/sirc/lib/candidacy-capture'
import type { AuthUser } from '#/features/auth/types/auth.types'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'

export type DraftTask = { title: string; detail: string; action: string }

const people = (count: number) =>
  `${count} ${count === 1 ? 'integrante' : 'integrantes'}`

/** Next step of a draft, or null when the account cannot work on it now. */
export function draftTask(
  application: ApplicationDraft,
  process: SircProcess | undefined,
  user: Pick<AuthUser, 'roles' | 'permissions'>,
): DraftTask | null {
  if (
    !process ||
    !applicationCaptureAccess(application, process, user).canEdit
  ) {
    return null
  }

  const {
    expected_people: expected,
    captured_people: captured,
    incomplete_people: incomplete,
  } = captureProgress(application, process)

  if (application.registrations.length === 0) {
    return {
      title: 'Agregar candidaturas',
      detail: 'La solicitud todavía no contiene candidaturas.',
      action: 'Abrir solicitud',
    }
  }
  if (expected === 0) return null

  if (captured < expected) {
    return {
      title: `Capturar ${expected - captured} de ${people(expected)}`,
      detail:
        incomplete > 0
          ? `Hay ${people(incomplete)} con datos incompletos.`
          : '',
      action: 'Continuar captura',
    }
  }
  if (incomplete > 0) {
    return {
      title: `Completar los datos de ${people(incomplete)}`,
      detail: '',
      action: 'Continuar captura',
    }
  }
  return {
    title: 'Revisar la solicitud',
    detail:
      'Los datos de todos los integrantes están completos. La revisión previa señala los documentos faltantes.',
    action: 'Abrir solicitud',
  }
}
