import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getEditingIdentity } from './editing-identity.api'

const { request } = vi.hoisted(() => ({ request: vi.fn() }))
vi.mock('./client', () => ({ apiRequest: request }))

describe('saved identity editing', () => {
  beforeEach(() => {
    request.mockReset()
  })

  it('loads identifiers and normalizes the date without using the query cache', async () => {
    request.mockResolvedValue({
      data: {
        birth_date: '1990-01-01T00:00:00.000000Z',
        curp: 'PEPM900101MDGRRR01',
        elector_key: 'PRPRMR90010110M100',
        voter_cic: '012345678',
        voter_ocr: '012345678901',
      },
    })
    const signal = new AbortController().signal
    expect(await getEditingIdentity(1, 2, 3, signal)).toEqual({
      birthDate: '1990-01-01',
      curp: 'PEPM900101MDGRRR01',
      electorKey: 'PRPRMR90010110M100',
      voterCic: '012345678',
      voterOcr: '012345678901',
    })
    expect(request).toHaveBeenCalledWith(
      '/api/sirc/applications/1/registrations/2/members/3/editing-identity',
      { method: 'POST', signal },
    )
  })

  it('preserves genuinely missing optional identifiers as empty inputs', async () => {
    request.mockResolvedValue({
      data: {
        birth_date: '1990-01-01',
        curp: null,
        elector_key: null,
        voter_cic: null,
        voter_ocr: null,
      },
    })
    expect((await getEditingIdentity(1, 2, 3)).voterCic).toBe('')
  })

  it('propagates denied access without supplying blank data that could overwrite saved values', async () => {
    request.mockRejectedValue(new Error('Forbidden'))
    await expect(getEditingIdentity(1, 2, 3)).rejects.toThrow('Forbidden')
  })
})
