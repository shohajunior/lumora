import { z } from 'zod'

export const LeadSchema = z
  .object({
    hospitalName: z.string().trim().min(2).max(120),
    contactName: z.string().trim().min(2).max(80),
    phone: z.string().trim().max(30).optional(),
    email: z.string().trim().email().max(120).optional(),
    message: z.string().trim().max(1000).optional(),
    turnstileToken: z.string().min(1).max(2048),
  })
  .refine((l) => !!l.phone || !!l.email, { message: 'contact_required', path: ['phone'] })

export type Lead = z.infer<typeof LeadSchema>
