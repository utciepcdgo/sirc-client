import { z } from 'zod'

import { applicationDocumentSchema } from '#/features/sirc/schemas/application.schemas'

export const documentOwnerTypeSchema = z.enum([
  'application',
  'registration',
  'member',
])

export const documentUploadResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    document: applicationDocumentSchema,
    upload: z.object({
      method: z.literal('PUT'),
      url: z.url(),
      headers: z
        .record(z.string(), z.union([z.string(), z.array(z.string())]))
        .transform((headers) =>
          Object.fromEntries(
            Object.entries(headers)
              // The browser sets Host from the signed URL; scripts cannot set it.
              .filter(([name]) => name.toLowerCase() !== 'host')
              .map(([name, value]) => [
                name,
                Array.isArray(value) ? value.join(', ') : value,
              ]),
          ),
        ),
    }),
    expires_in_minutes: z.number().int().positive(),
    max_bytes: z.number().int().positive(),
  }),
})

export const documentConfirmationResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    document: applicationDocumentSchema,
  }),
})

export const documentDownloadResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    url: z.url(),
    expires_in_minutes: z.number().int().positive(),
  }),
})
