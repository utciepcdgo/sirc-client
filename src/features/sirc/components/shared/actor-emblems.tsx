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
  if (actor.jointEmblem) {
    return <EmblemAvatar size={size} name={actor.name} {...actor.jointEmblem} />
  }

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
        <EmblemAvatar
          key={party.id}
          size={size}
          name={party.name}
          acronym={party.acronym}
          logoUrl={party.logoUrl}
        />
      ))}
    </span>
  )
}

function EmblemAvatar({
  size,
  name,
  acronym,
  logoUrl,
}: {
  size: 'sm' | 'lg'
  name: string
  acronym?: string | null
  logoUrl?: string | null
}) {
  return (
    <Avatar
      size={size}
      title={name}
      role="img"
      aria-label={name}
      className="rounded-none after:hidden"
    >
      {logoUrl ? (
        <AvatarImage
          src={logoUrl}
          alt=""
          loading="lazy"
          className="rounded-none object-contain"
        />
      ) : null}
      <AvatarFallback className="rounded-none bg-transparent">
        {initials(acronym ?? name)}
      </AvatarFallback>
    </Avatar>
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
