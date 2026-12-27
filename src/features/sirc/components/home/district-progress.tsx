import { Link } from '@tanstack/react-router'

import {
  captureStateLabels,
  captureStates,
  registrationCapture,
} from '#/features/sirc/lib/candidacy-capture'
import type {
  CaptureState,
  RoleCapture,
} from '#/features/sirc/lib/candidacy-capture'
import {
  registrationTerritory,
  roleLabel,
} from '#/features/sirc/lib/candidacy-slots'
import type { ApplicationDraft } from '#/features/sirc/types/application.types'
import type { SircProcess } from '#/features/sirc/types/context.types'
import { cn } from '#/lib/utils'

/** One cell per district: upper bar for the primary, lower for the substitute. */
export function DistrictProgress({
  application,
  process,
}: {
  application: ApplicationDraft
  process: SircProcess
}) {
  const districts = application.registrations
    .map((registration) => ({
      id: registration.id,
      number:
        process.districts.find(
          (item) => item.id === registration.electoral_district_id,
        )?.number ?? 0,
      territory: registrationTerritory(registration, process),
      roles: registrationCapture(application, registration, process),
    }))
    .filter(
      ({ territory, roles }) =>
        territory.kind === 'district' && roles.length > 0,
    )
    .sort((left, right) => left.number - right.number)

  if (districts.length < 2) return null

  return (
    <div className="flex flex-col gap-3">
      <ul
        aria-label="Avance por distrito"
        className="-mx-1.5 grid grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-1"
      >
        {districts.map(({ id, territory, roles }) => (
          <li key={id}>
            <Link
              to="/solicitudes/$applicationId"
              params={{ applicationId: String(application.id) }}
              hash={`candidatura-${id}`}
              preload="intent"
              aria-label={`Distrito ${territory.mark}. ${roles
                .map(
                  ({ role, state }) =>
                    `${roleLabel(role)}: ${captureStateLabels[state].toLocaleLowerCase('es-MX')}`,
                )
                .join('. ')}`}
              className="flex min-h-11 flex-col justify-center gap-0.5 rounded-md p-1.5 outline-none hover:bg-muted focus-visible:ring-3"
            >
              <span className="text-center text-xs font-semibold">
                {territory.mark}
              </span>
              <RoleBar roles={roles} role="primary" />
              <RoleBar roles={roles} role="substitute" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
        <span>Barra superior: propietaria. Barra inferior: suplente.</span>
        {[...captureStates].reverse().map((state) => (
          <span key={state} className="inline-flex items-center gap-1.5">
            <Bar state={state} className="w-6" />
            {captureStateLabels[state]}
          </span>
        ))}
      </div>
    </div>
  )
}

function RoleBar({
  roles,
  role,
}: {
  roles: RoleCapture[]
  role: RoleCapture['role']
}) {
  const state = roles.find((item) => item.role === role)?.state

  // Un carácter ajeno a la cuenta conserva su lugar, para no invertir las barras.
  return state ? <Bar state={state} /> : <span className="block h-2" />
}

function Bar({
  state,
  className,
}: {
  state: CaptureState
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'block h-2 overflow-hidden rounded-[2px] border',
        state === 'missing' ? 'border-input' : 'border-foreground',
        className,
      )}
    >
      <span
        className={cn(
          'block h-full bg-foreground',
          { missing: 'w-0', incomplete: 'w-1/2', complete: 'w-full' }[state],
        )}
      />
    </span>
  )
}
