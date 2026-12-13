import { z } from 'zod'

export const CHIEF_THRESHOLD_MAX = 100
export const DIRECTOR_THRESHOLD_MAX = 200

export const ThresholdsSchema = z
  .object({
    chiefThreshold: z.number().int().min(1).max(CHIEF_THRESHOLD_MAX),
    directorThreshold: z.number().int().min(2).max(DIRECTOR_THRESHOLD_MAX),
  })
  .refine((v) => v.directorThreshold > v.chiefThreshold, { path: ['directorThreshold'], message: 'director_must_exceed_chief' })

export type Thresholds = z.infer<typeof ThresholdsSchema>
