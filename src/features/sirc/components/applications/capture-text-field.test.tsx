import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { CaptureTextField } from './capture-text-field'

const render = (error?: string) =>
  renderToStaticMarkup(
    <CaptureTextField
      name="curp"
      label="CURP"
      value=""
      error={error}
      required
      onValueChange={() => {}}
    />,
  )

describe('campo de texto de la captura', () => {
  it('asocia el mensaje de error con su campo', () => {
    const html = render('CURP: dato obligatorio.')
    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain('aria-describedby="curp-error"')
    expect(html).toMatch(/id="curp-error"[^>]*>CURP: dato obligatorio\./)
  })

  it('no anuncia una alerta vacía cuando no hay error', () => {
    const html = render()
    expect(html).not.toContain('role="alert"')
    expect(html).not.toContain(' aria-invalid=')
    expect(html).toContain('aria-required="true"')
  })
})
