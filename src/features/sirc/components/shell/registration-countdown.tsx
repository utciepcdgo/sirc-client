import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { CalendarClockIcon, CalendarCheckIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '#/components/ui/sidebar'
import {
  countdownParts,
  formatRegistrationDeadline,
  registrationCountdown,
  registrationWindow,
} from '#/features/sirc/lib/registration-countdown'
import type { SircProcess } from '#/features/sirc/types/context.types'

export function RegistrationCountdown({ process }: { process: SircProcess }) {
  const { isMobile, state, setOpen } = useSidebar()
  const schedule = registrationWindow(process)
  if (!schedule) return null

  if (!isMobile && state === 'collapsed') {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            aria-label="Ver plazo de registro"
            tooltip="Ver plazo de registro"
            onClick={() => setOpen(true)}
          >
            <CalendarClockIcon aria-hidden="true" />
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    )
  }

  return <CountdownCard {...schedule} timeZone={process.timezone} />
}

function CountdownCard({
  opensAt,
  closesAt,
  closed,
  timeZone,
}: NonNullable<ReturnType<typeof registrationWindow>> & { timeZone: string }) {
  const [now, setNow] = useState<number | null>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    let timeout: number | undefined
    const sync = () => {
      window.clearTimeout(timeout)
      if (document.hidden) return

      const sampledNow = Date.now()
      setNow(sampledNow)
      const current = registrationCountdown(
        { opensAt, closesAt, closed },
        sampledNow,
      )
      if (current.phase !== 'closed') {
        // Align to the displayed second, including the exact phase boundary.
        timeout = window.setTimeout(sync, current.remainingMs % 1000 || 1000)
      }
    }
    timeout = window.setTimeout(sync, 0)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('focus', sync)
    return () => {
      window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('focus', sync)
    }
  }, [opensAt, closesAt, closed])

  const current = closed
    ? ({ phase: 'closed' } as const)
    : now === null
      ? null
      : registrationCountdown({ opensAt, closesAt, closed }, now)
  const heading =
    current?.phase === 'opening'
      ? 'Apertura del registro'
      : current?.phase === 'closing'
        ? 'Cierre del registro'
        : current?.phase === 'closed'
          ? 'Registro cerrado'
          : 'Plazo de registro'
  const Icon =
    current?.phase === 'closed' ? CalendarCheckIcon : CalendarClockIcon
  const active = current && current.phase !== 'closed' ? current : null
  const deadline = active?.deadline
  const formattedDeadline = useMemo(
    () =>
      deadline === undefined
        ? null
        : formatRegistrationDeadline(deadline, timeZone),
    [deadline, timeZone],
  )

  return (
    <Card size="sm" className="gap-2 border-sidebar-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2" role="status">
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          {heading}
        </CardTitle>
      </CardHeader>
      {active ? (
        <CardContent>
          <motion.div
            key={active.phase}
            className="flex flex-col gap-1.5"
            initial={reduceMotion ? { opacity: 0.75 } : { opacity: 0.75, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <RemainingTime remainingMs={active.remainingMs} />
            {formattedDeadline ? (
              <time
                dateTime={new Date(active.deadline).toISOString()}
                className="text-xs text-muted-foreground"
              >
                {formattedDeadline}
              </time>
            ) : null}
          </motion.div>
        </CardContent>
      ) : null}
    </Card>
  )
}

function RemainingTime({ remainingMs }: { remainingMs: number }) {
  const { days, hours, minutes, seconds } = countdownParts(remainingMs)
  const dayLabel = days === 1 ? 'día' : 'días'
  const clock = [hours, minutes, seconds]
    .map((part) => String(part).padStart(2, '0'))
    .join(':')

  return (
    <div
      role="timer"
      aria-live="off"
      className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 tabular-nums"
    >
      <span className="sr-only">
        {days} {dayLabel}, {hours} {hours === 1 ? 'hora' : 'horas'}, {minutes}{' '}
        {minutes === 1 ? 'minuto' : 'minutos'}, {seconds}{' '}
        {seconds === 1 ? 'segundo' : 'segundos'}
      </span>
      <span aria-hidden="true" className="flex items-baseline gap-1.5">
        <span className="text-2xl leading-none font-semibold tracking-tight">
          {days}
        </span>
        <span className="text-muted-foreground">{dayLabel}</span>
      </span>
      <span aria-hidden="true" className="text-sm font-medium">
        {clock}
      </span>
    </div>
  )
}
