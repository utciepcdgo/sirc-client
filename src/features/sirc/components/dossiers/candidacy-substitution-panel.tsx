import { useMemo, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import {
  ArrowRightIcon,
  GitCompareArrowsIcon,
  LoaderCircleIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import { Textarea } from '#/components/ui/textarea'
import { createCandidacySubstitution } from '#/features/sirc/api/dossiers.api'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import type {
  RegistrationDossier,
  SubstitutionCause,
} from '#/features/sirc/types/dossier.types'

const CAUSES: Array<{ value: SubstitutionCause; label: string }> = [
  { value: 'renunciation', label: 'Renuncia' },
  { value: 'death', label: 'Fallecimiento' },
  { value: 'incapacity', label: 'Incapacidad' },
  { value: 'disqualification', label: 'Inhabilitación' },
  { value: 'other_legal_cause', label: 'Otra causa prevista' },
]

export function CandidacySubstitutionPanel({
  dossier,
}: {
  dossier: RegistrationDossier
}) {
  if (dossier.substitution) {
    return <ReplacementLineage dossier={dossier} />
  }

  const activeSubstitution = dossier.substitution_history.find(
    (item) => item.status === 'pending',
  )
  if (activeSubstitution) {
    return (
      <Alert className="border-warning/30 bg-warning/10">
        <GitCompareArrowsIcon aria-hidden="true" />
        <AlertTitle>Sustitución en trámite</AlertTitle>
        <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
          <span>
            El registro actual sigue vigente mientras el IEPC revisa la
            propuesta de sustitución.
          </span>
          <Button
            size="sm"
            variant="outline"
            render={
              <Link
                to="/solicitudes/$applicationId"
                params={{
                  applicationId: String(
                    activeSubstitution.replacement_application_id,
                  ),
                }}
                preload="intent"
              />
            }
            nativeButton={false}
          >
            Abrir sustitución
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  return <StartSubstitution dossier={dossier} />
}

function ReplacementLineage({ dossier }: { dossier: RegistrationDossier }) {
  const substitution = dossier.substitution
  if (!substitution) return null

  const pending = substitution.status === 'pending'

  return (
    <Alert
      className={
        pending
          ? 'border-warning/30 bg-warning/10'
          : 'border-information/30 bg-information/10'
      }
    >
      <GitCompareArrowsIcon aria-hidden="true" />
      <AlertTitle>
        {pending ? 'Propuesta de sustitución' : 'Expediente de sustitución'}
      </AlertTitle>
      <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
        <span>
          {pending
            ? 'El registro anterior permanece vigente hasta que el IEPC resuelva esta propuesta.'
            : 'Este expediente conserva la relación con la candidatura que le antecede.'}
        </span>
        <Button
          size="sm"
          variant="outline"
          render={
            <Link
              to="/solicitudes/$applicationId/candidaturas/$registrationId"
              params={{
                applicationId: String(substitution.original_application_id),
                registrationId: String(substitution.original_registration_id),
              }}
              preload="intent"
            />
          }
          nativeButton={false}
        >
          Consultar registro anterior
        </Button>
      </AlertDescription>
    </Alert>
  )
}

function StartSubstitution({ dossier }: { dossier: RegistrationDossier }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [reason, setReason] = useState('')
  const allowedCauses = useMemo(
    () =>
      CAUSES.filter((item) =>
        dossier.capabilities.allowed_substitution_causes.includes(item.value),
      ),
    [dossier.capabilities.allowed_substitution_causes],
  )
  const [cause, setCause] = useState<SubstitutionCause | ''>(
    allowedCauses[0]?.value ?? '',
  )
  const mutation = useMutation({ mutationFn: createCandidacySubstitution })
  const reasonError =
    submitted && reason.trim().length < 20
      ? 'El motivo requiere al menos 20 caracteres.'
      : null

  async function startSubstitution() {
    setSubmitted(true)
    if (!cause || reason.trim().length < 20) return

    const substitution = await mutation.mutateAsync({
      registrationId: dossier.registration.id,
      cause,
      reason,
    })
    toast.success('Solicitud de sustitución creada.')
    await navigate({
      to: '/solicitudes/$applicationId',
      params: {
        applicationId: String(substitution.replacement_application_id),
      },
    })
  }

  return (
    <>
      <Alert>
        <GitCompareArrowsIcon aria-hidden="true" />
        <AlertTitle>Sustitución de candidatura</AlertTitle>
        <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
          <span>
            {dossier.capabilities.can_start_substitution
              ? 'Crea una propuesta vinculada a este registro sin modificar su vigencia actual.'
              : dossier.capabilities.substitution_unavailable_reason}
          </span>
          {dossier.capabilities.can_start_substitution ? (
            <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
              Iniciar sustitución
            </Button>
          ) : null}
        </AlertDescription>
      </Alert>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Iniciar sustitución</DialogTitle>
            <DialogDescription>
              Se creará una solicitud nueva con el mismo cargo y territorio. El
              registro vigente no cambiará hasta que el IEPC apruebe el
              reemplazo.
            </DialogDescription>
          </DialogHeader>

          <FieldGroup>
            <Field data-invalid={submitted && !cause}>
              <FieldLabel htmlFor="substitution-cause">Causa</FieldLabel>
              <Select
                items={allowedCauses}
                value={cause}
                onValueChange={(value) => setCause(value ?? '')}
              >
                <SelectTrigger
                  id="substitution-cause"
                  className="w-full"
                  aria-invalid={submitted && !cause}
                >
                  <SelectValue placeholder="Sin causa seleccionada" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {allowedCauses.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldError>
                {submitted && !cause ? 'Falta la causa de sustitución.' : null}
              </FieldError>
            </Field>

            <Field data-invalid={reasonError !== null}>
              <FieldLabel htmlFor="substitution-reason">
                Motivo y antecedentes
              </FieldLabel>
              <Textarea
                id="substitution-reason"
                value={reason}
                rows={5}
                maxLength={5000}
                aria-invalid={reasonError !== null}
                placeholder="Motivo y antecedentes de la sustitución."
                onChange={(event) => setReason(event.target.value)}
              />
              <FieldDescription>
                {reason.length.toLocaleString('es-MX')} de 5,000 caracteres.
              </FieldDescription>
              <FieldError>{reasonError}</FieldError>
            </Field>
          </FieldGroup>

          <ApiErrorAlert
            error={mutation.error}
            title="No se inició la sustitución"
          />

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button
              type="button"
              disabled={mutation.isPending}
              onClick={() => void startSubstitution()}
            >
              {mutation.isPending ? (
                <LoaderCircleIcon
                  data-icon="inline-start"
                  className="animate-spin"
                />
              ) : (
                <GitCompareArrowsIcon data-icon="inline-start" />
              )}
              Crear solicitud de sustitución
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function SubstitutionBadge({
  dossier,
}: {
  dossier: RegistrationDossier
}) {
  if (dossier.registration.registration_type !== 'substitution') return null

  return (
    <Badge variant="warning">
      <GitCompareArrowsIcon aria-hidden="true" />
      Sustitución
    </Badge>
  )
}
