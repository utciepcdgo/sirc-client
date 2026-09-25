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
      headers: z.record(z.string(), z.string()),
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
