import { z } from 'zod'
import { apiRequest } from './client'
import { normalizeDateOnly } from '#/features/sirc/lib/date-only'

const editingIdentitySchema = z.object({
  data: z.object({
    birth_date: z.string().transform(normalizeDateOnly),
    curp: z.string().nullable(),
    elector_key: z.string().nullable(),
    voter_cic: z.string().nullable(),
    voter_ocr: z.string().nullable(),
  }),
})

export async function getEditingIdentity(
  applicationId: number,
  registrationId: number,
  memberId: number,
  signal?: AbortSignal,
) {
  const response = await apiRequest<unknown>(
    `/api/sirc/applications/${applicationId}/registrations/${registrationId}/members/${memberId}/editing-identity`,
    { method: 'POST', signal },
  )
  const { data } = editingIdentitySchema.parse(response)
  return {
    birthDate: data.birth_date,
    curp: data.curp ?? '',
    electorKey: data.elector_key ?? '',
    voterCic: data.voter_cic ?? '',
    voterOcr: data.voter_ocr ?? '',
  }
}
