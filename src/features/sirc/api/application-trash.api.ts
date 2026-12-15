import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'

import { apiRequest } from '#/features/sirc/api/client'
import { sircQueryKeys } from '#/features/sirc/api/context.api'

const trashPageSchema = z.object({
  data: z.array(
    z.object({
      id: z.number().int().positive(),
      process_name: z.string(),
      timezone: z.string(),
      registrations_count: z.number().int().nonnegative(),
      members_count: z.number().int().nonnegative(),
      expires_at: z.iso.datetime({ offset: true }),
    }),
  ),
  last_page: z.number().int().positive(),
})

export const applicationTrashQueryOptions = (page: number) =>
  queryOptions({
    queryKey: [...sircQueryKeys.applications(), 'trash', page],
    queryFn: async ({ signal }) =>
      trashPageSchema.parse(
        await apiRequest<unknown>(`/api/sirc/applications/trash?page=${page}`, {
          signal,
        }),
      ),
  })

export async function moveDraftToTrash(id: number) {
  await apiRequest(`/api/sirc/applications/${id}/trash`, {
    method: 'DELETE',
  })
}

export async function restoreDraftFromTrash(id: number) {
  await apiRequest(`/api/sirc/applications/${id}/restore`, {
    method: 'POST',
  })
}
