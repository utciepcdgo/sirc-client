import { describe, expect, it } from 'vitest'

import {
  applicationStatusMeta,
  getApplicationStatusMeta,
} from '#/features/sirc/lib/application-status'
import type { ApplicationStatus } from '#/features/sirc/lib/application-status'

describe('application status copy', () => {
  it.each<ApplicationStatus>([
    'draft',
    'submitted',
    'under_review',
    'requirements_pending',
    'resolved',
    'cancelled',
  ])('provides humanized guidance for %s', (status) => {
    const meta = applicationStatusMeta[status]

    expect(meta.label.length).toBeGreaterThan(0)
    expect(meta.title.length).toBeGreaterThan(0)
    expect(meta.description.length).toBeGreaterThan(20)
  })

  it('distinguishes attention, completion and cancellation semantically', () => {
    expect(applicationStatusMeta.requirements_pending.tone).toBe('warning')
    expect(applicationStatusMeta.resolved.tone).toBe('success')
    expect(applicationStatusMeta.cancelled.tone).toBe('error')
  })

  it('keeps an unknown future status understandable', () => {
    const meta = getApplicationStatusMeta('future_status')

    expect(meta.label).toBe('Estado actualizado')
    expect(meta.description).toContain('IEPC')
  })
})
