import { z } from 'zod'

const PHONE = /^\+?[0-9][0-9 ()-]{6,20}$/

const isHttps = (v: string) => {
  try {
    return new URL(v).protocol === 'https:'
  } catch {
    return false
  }
}

const optionalHttps = z.string().trim().max(300).refine((v) => v === '' || isHttps(v), 'https_url')

export const ServiceSchema = z.object({
  name: z.string().trim().min(1).max(60),
  price: z.string().trim().max(30),
})

export const MAX_SERVICES = 8

export const ProfileSchema = z.object({
  about: z.string().trim().max(600),
  phone: z.string().trim().max(24).refine((v) => v === '' || PHONE.test(v), 'phone'),
  hours: z.string().trim().max(80),
  bookingUrl: optionalHttps,
  photoUrl: optionalHttps,
  services: z.array(ServiceSchema).max(MAX_SERVICES),
})

export type HospitalProfile = z.infer<typeof ProfileSchema>

export type ProCard = Pick<HospitalProfile, 'photoUrl' | 'phone' | 'bookingUrl' | 'services'>

export const EMPTY_PROFILE: HospitalProfile = { about: '', phone: '', hours: '', bookingUrl: '', photoUrl: '', services: [] }

export type ProfileRow = {
  about?: string | null
  phone?: string | null
  hours?: string | null
  booking_url?: string | null
  photo_url?: string | null
  services?: unknown
}

export const isPro = (proUntil: string | null | undefined, now = Date.now()): boolean => {
  if (!proUntil) return false
  const t = Date.parse(proUntil)
  return Number.isFinite(t) && t > now
}

export function profileFromRow(row: ProfileRow | null | undefined): HospitalProfile {
  if (!row) return EMPTY_PROFILE
  const services = Array.isArray(row.services) ? row.services.flatMap((s) => {
    const parsed = ServiceSchema.safeParse(s)
    return parsed.success ? [parsed.data] : []
  }) : []
  const parsed = ProfileSchema.safeParse({
    about: row.about ?? '',
    phone: row.phone ?? '',
    hours: row.hours ?? '',
    bookingUrl: row.booking_url ?? '',
    photoUrl: row.photo_url ?? '',
    services: services.slice(0, MAX_SERVICES),
  })
  return parsed.success ? parsed.data : EMPTY_PROFILE
}

export const profileToRow = (p: HospitalProfile, hospitalId: string, userId: string | null) => ({
  hospital_id: hospitalId,
  about: p.about,
  phone: p.phone,
  hours: p.hours,
  booking_url: p.bookingUrl,
  photo_url: p.photoUrl,
  services: p.services,
  updated_by: userId,
  updated_at: new Date().toISOString(),
})

export const cardOf = (p: HospitalProfile): ProCard => ({
  photoUrl: p.photoUrl,
  phone: p.phone,
  bookingUrl: p.bookingUrl,
  services: p.services.slice(0, 3),
})
