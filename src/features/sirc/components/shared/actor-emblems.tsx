import { UserRoundIcon } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import type { RegistrationActor } from '#/features/sirc/lib/registration-actor'

export function ActorEmblems({
  actor,
  size = 'lg',
}: {
  actor: RegistrationActor
  size?: 'sm' | 'lg'
}) {
  if (actor.parties.length === 0) {
    return (
      <Avatar size={size} role="img" aria-label={actor.type}>
        <AvatarFallback>
          <UserRoundIcon aria-hidden="true" className="size-4" />
        </AvatarFallback>
      </Avatar>
    )
  }

  return (
    <span
      className="flex shrink-0 flex-wrap items-center gap-2"
      role="group"
      aria-label={`Partidos integrantes de ${actor.name}`}
    >
      {actor.parties.map((party) => (
        <Avatar
          key={party.id}
          size={size}
          title={party.name}
          role="img"
          aria-label={party.name}
          className="rounded-none after:hidden"
        >
          {party.logoUrl ? (
            <AvatarImage
              src={party.logoUrl}
              alt=""
              loading="lazy"
              className="rounded-none object-contain"
            />
          ) : null}
          <AvatarFallback className="rounded-none bg-transparent">
            {initials(party.acronym ?? party.name)}
          </AvatarFallback>
        </Avatar>
      ))}
    </span>
  )
}

function initials(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toLocaleUpperCase('es-MX')
}
