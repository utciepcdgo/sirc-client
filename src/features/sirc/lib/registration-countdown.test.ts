import { describe, expect, it } from 'vitest'
import {
  countdownParts,
  formatRegistrationDeadline,
  registrationCountdown,
  registrationWindow,
} from './registration-countdown'

const process = {
  status: 'configured',
  registration_opens_at: '2027-03-17T00:00:00-06:00',
  registration_closes_at: '2027-03-30T23:59:59-06:00',
}

function schedule(status = process.status) {
  const result = registrationWindow({ ...process, status })
  if (!result) throw new Error('Missing test registration window')
  return result
}

describe('cuenta regresiva del registro', () => {
  it('muestra sólo el plazo de apertura y respeta el desfase horario de la API', () => {
    const window = schedule()
    expect(
      registrationCountdown(window, Date.parse('2027-03-17T05:59:59Z')),
    ).toEqual({
      phase: 'opening',
      deadline: Date.parse('2027-03-17T06:00:00Z'),
      remainingMs: 1000,
    })
  })

  it('en el instante de apertura cambia al cierre, incluso si el proceso aún figura como configurado', () => {
    const window = schedule()
    expect(registrationCountdown(window, window.opensAt)).toEqual({
      phase: 'closing',
      deadline: window.closesAt,
      remainingMs: window.closesAt - window.opensAt,
    })
  })

  it('retira el reloj al terminar el plazo, sin mostrar tiempo negativo', () => {
    const window = schedule('open')
    expect(registrationCountdown(window, window.closesAt - 1).phase).toBe(
      'closing',
    )
    expect(registrationCountdown(window, window.closesAt)).toEqual({
      phase: 'closed',
    })
    expect(registrationCountdown(window, window.closesAt + 10000)).toEqual({
      phase: 'closed',
    })
  })

  it.each(['closed', 'archived'])(
    'respeta el estado %s aunque la fecha programada no haya llegado',
    (status) => {
      const window = schedule(status)
      expect(registrationCountdown(window, window.opensAt + 1000)).toEqual({
        phase: 'closed',
      })
    },
  )

  it('no muestra plazos sin confirmar, fechas ambiguas ni intervalos invertidos', () => {
    expect(registrationWindow({ ...process, status: 'draft' })).toBeNull()
    expect(
      registrationWindow({ ...process, registration_opens_at: '2027-03-17' }),
    ).toBeNull()
    expect(
      registrationWindow({
        ...process,
        registration_closes_at: '2027-03-16T00:00:00-06:00',
      }),
    ).toBeNull()
  })

  it('desglosa el tiempo restante en días y reloj, sin anticipar el cero', () => {
    expect(countdownParts(2 * 86400000 + 3600000 + 2 * 60000 + 3000)).toEqual({
      days: 2,
      hours: 1,
      minutes: 2,
      seconds: 3,
    })
    expect(countdownParts(1)).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 1,
    })
  })

  it('muestra la hora del proceso en formato de 24 horas', () => {
    const window = schedule()
    expect(
      formatRegistrationDeadline(window.closesAt, 'America/Mexico_City'),
    ).toContain('23:59')
    expect(
      formatRegistrationDeadline(window.closesAt, 'Invalid/Timezone'),
    ).toBeNull()
  })
})
