import { useId, useMemo, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowRightIcon,
  GitCompareArrowsIcon,
  LoaderCircleIcon,
} from 'lucide-react'
import { toast } from 'sonner'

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
  DialogTrigger,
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
import { sircQueryKeys } from '#/features/sirc/api/context.api'
import { ApiErrorAlert } from '#/features/sirc/components/shared/api-error-alert'
import { roleLabel } from '#/features/sirc/lib/candidacy-slots'
import type {
  DossierChange,
  DossierChangeTarget,
} from '#/features/sirc/lib/dossier-adjustments'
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

export function FormulaSubstitutionAction({
  dossier,
}: {
  dossier: RegistrationDossier
}) {
  if (dossier.substitution) return null
  const pending = dossier.substitution_history.find(
    (item) => item.status === 'pending' && item.original_member_id == null,
  )
  if (pending) return <CandidacyChangeLink change={pending} />
  if (
    dossier.capabilities.can_start_substitution &&
    dossier.capabilities.substitution_members.length === 0 &&
    dossier.capabilities.allowed_substitution_causes.some((cause) =>
      CAUSES.some((option) => option.value === cause),
    )
  ) {
    return <CandidacyChangeDialog dossier={dossier} />
  }
  return null
}

export function CandidacyChangeLink({ change }: { change: DossierChange }) {
  if (change.replacement_channel === 'physical') {
    const label =
      change.status === 'approved'
        ? change.replacement_name
          ? `Sustituida por ${change.replacement_name}`
          : 'Sustituida mediante recepción física'
        : `Sustitución física no aprobada${change.replacement_name ? `: ${change.replacement_name}` : ''}`
    return (
      <p className="text-sm text-muted-foreground">
        {[label, change.replacement_folio]
          .filter(Boolean)
          .join(' · ')}
      </p>
    )
  }

  const applicationId = String(change.replacement_application_id)
  const label =
    change.cause === 'data_correction' ? 'Ver corrección' : 'Ver sustitución'
  return (
    <Button
      size="sm"
      variant="outline"
      nativeButton={false}
      render={
        change.status === 'pending' ? (
          <Link
            to="/solicitudes/$applicationId"
            params={{ applicationId }}
            preload="intent"
          />
        ) : (
          <Link
            to="/solicitudes/$applicationId/candidaturas/$registrationId"
            params={{
              applicationId,
              registrationId: String(change.replacement_registration_id),
            }}
            preload="intent"
          />
        )
      }
    >
      {label}
      <ArrowRightIcon data-icon="inline-end" />
    </Button>
  )
}

export function CandidacyChangeOrigin({
  dossier,
}: {
  dossier: RegistrationDossier
}) {
  const substitution = dossier.substitution
  if (!substitution) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      {substitution.cause !== 'data_correction' &&
      substitution.original_member ? (
        <p className="text-sm text-muted-foreground">
          Candidatura anterior: {substitution.original_member.name}
        </p>
      ) : null}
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
        Consultar candidatura anterior
      </Button>
      {substitution.origin_registration_id &&
      substitution.origin_application_id &&
      substitution.origin_registration_id !==
        substitution.original_registration_id ? (
        <Button
          size="sm"
          variant="outline"
          render={
            <Link
              to="/solicitudes/$applicationId/candidaturas/$registrationId"
              params={{
                applicationId: String(substitution.origin_application_id),
                registrationId: String(substitution.origin_registration_id),
              }}
            />
          }
          nativeButton={false}
        >
          Consultar expediente de origen
        </Button>
      ) : null}
    </div>
  )
}

export function CandidacyChangeDialog({
  dossier,
  correction = false,
  member,
}: {
  dossier: RegistrationDossier
  correction?: boolean
  member?: DossierChangeTarget
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [reason, setReason] = useState('')
  const [destination, setDestination] = useState('new')
  const individual = member !== undefined
  const drafts = correction
    ? dossier.capabilities.compatible_correction_drafts
    : dossier.capabilities.compatible_substitution_drafts
  const fieldId = useId()
  const startLabel = correction
    ? 'Corregir datos'
    : individual
      ? 'Iniciar sustitución'
      : 'Iniciar sustitución de la candidatura'
  const destinations = [
    {
      value: 'new',
      label: correction
        ? 'Nuevo borrador de correcciones'
        : 'Nuevo borrador de sustituciones',
    },
    ...drafts.map((draft) => ({
      value: String(draft.id),
      label: `Borrador n.º ${draft.id} · ${draft.registrations_count} ${draft.registrations_count === 1 ? 'candidatura' : 'candidaturas'}`,
    })),
  ]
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
  const mutation = useMutation({
    mutationFn: createCandidacySubstitution,
    onSuccess: async (substitution, input) => {
      const id = substitution.replacement_application_id
      setOpen(false)
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: sircQueryKeys.applications(),
        }),
        queryClient.invalidateQueries({
          queryKey: sircQueryKeys.application(id),
        }),
        queryClient.invalidateQueries({
          queryKey: sircQueryKeys.applicationCompliance(id),
        }),
        queryClient.invalidateQueries({
          queryKey: sircQueryKeys.registrationDossier(
            dossier.application.id,
            dossier.registration.id,
          ),
        }),
      ])
      toast.success(
        correction
          ? input.destinationApplicationId === undefined
            ? 'Borrador de correcciones creado.'
            : 'Corrección agregada al borrador.'
          : input.destinationApplicationId === undefined
            ? 'Borrador de sustituciones creado.'
            : 'Sustitución agregada al borrador.',
      )
      await navigate({
        to: '/solicitudes/$applicationId',
        params: { applicationId: String(id) },
      })
    },
  })
  const reasonError =
    !individual && submitted && reason.trim().length < 20
      ? 'El motivo requiere al menos 20 caracteres.'
      : null

  function startSubstitution() {
    setSubmitted(true)
    const selectedCause = correction
      ? 'data_correction'
      : individual
        ? 'during_registration'
        : cause
    if (
      mutation.isPending ||
      !selectedCause ||
      (!individual && reason.trim().length < 20)
    )
      return

    mutation.mutate({
      registrationId: dossier.registration.id,
      cause: selectedCause,
      reason,
      originalMemberId: member?.id,
      destinationApplicationId:
        destination === 'new' ? undefined : Number(destination),
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (mutation.isPending) return
        if (next) {
          setDestination('new')
          setReason('')
          setCause(allowedCauses[0]?.value ?? '')
          setSubmitted(false)
          mutation.reset()
        }
        setOpen(next)
      }}
    >
      <DialogTrigger
        aria-label={
          member
            ? `${startLabel}: ${roleLabel(member.role)}, ${member.name}`
            : undefined
        }
        render={<Button size="sm" variant="outline" />}
      >
        {startLabel}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{startLabel}</DialogTitle>
          <DialogDescription>
            {member
              ? `${roleLabel(member.role)} · ${member.name}`
              : 'La candidatura anterior no cambia hasta que el IEPC apruebe la sustitución.'}
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          {drafts.length > 0 ? (
            <Field>
              <FieldLabel htmlFor={`${fieldId}-destination`}>
                Borrador para el cambio
              </FieldLabel>
              <Select
                items={destinations}
                value={destination}
                onValueChange={(value) => setDestination(value ?? 'new')}
                disabled={mutation.isPending}
              >
                <SelectTrigger id={`${fieldId}-destination`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {destinations.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          ) : null}
          {!individual ? (
            <>
              <Field data-invalid={submitted && !cause}>
                <FieldLabel htmlFor={`${fieldId}-cause`}>Causa</FieldLabel>
                <Select
                  items={allowedCauses}
                  value={cause}
                  onValueChange={(value) => setCause(value ?? '')}
                >
                  <SelectTrigger
                    id={`${fieldId}-cause`}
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
                  {submitted && !cause
                    ? 'Falta la causa de sustitución.'
                    : null}
                </FieldError>
              </Field>

              <Field data-invalid={reasonError !== null}>
                <FieldLabel htmlFor={`${fieldId}-reason`}>
                  Motivo y antecedentes
                </FieldLabel>
                <Textarea
                  id={`${fieldId}-reason`}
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
            </>
          ) : null}
        </FieldGroup>

        <ApiErrorAlert
          error={mutation.error}
          title={
            correction
              ? 'No se inició la corrección'
              : 'No se inició la sustitución'
          }
        />

        <DialogFooter>
          <DialogClose
            disabled={mutation.isPending}
            render={<Button variant="outline" />}
          >
            Cancelar
          </DialogClose>
          <Button
            type="button"
            disabled={mutation.isPending}
            onClick={startSubstitution}
          >
            {mutation.isPending ? (
              <LoaderCircleIcon
                data-icon="inline-start"
                className="animate-spin"
              />
            ) : (
              <GitCompareArrowsIcon data-icon="inline-start" />
            )}
            {destination === 'new' ? 'Crear borrador' : 'Agregar al borrador'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
      {dossier.substitution?.cause === 'data_correction'
        ? 'Corrección de datos'
        : 'Sustitución'}
    </Badge>
  )
}
