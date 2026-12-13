import type { SupabaseClient } from '@supabase/supabase-js'
import { isPro, profileFromRow, type HospitalProfile } from './pro.js'

const PROFILE_COLUMNS = 'hospital_id, about, phone, hours, booking_url, photo_url, services'

export async function loadProProfiles(db: SupabaseClient, hospitalIds: string[]): Promise<Map<string, HospitalProfile>> {
  if (hospitalIds.length === 0) return new Map()
  const { data: rows, error } = await db.from('hospitals').select('id, pro_until').in('id', hospitalIds)
  if (error || !rows) return new Map()
  const proIds = rows.filter((r) => isPro(r.pro_until as string | null)).map((r) => r.id as string)
  if (proIds.length === 0) return new Map()

  const { data: profiles } = await db.from('hospital_profiles').select(PROFILE_COLUMNS).in('hospital_id', proIds)
  const byId = new Map((profiles ?? []).map((p) => [p.hospital_id as string, p]))
  return new Map(proIds.map((id) => [id, profileFromRow(byId.get(id))]))
}

export async function loadOwnProfile(db: SupabaseClient, hospitalId: string): Promise<{ proUntil: string | null; profile: HospitalProfile }> {
  const { data: hospital } = await db.from('hospitals').select('pro_until').eq('id', hospitalId).maybeSingle()
  const { data: row } = await db.from('hospital_profiles').select(PROFILE_COLUMNS).eq('hospital_id', hospitalId).maybeSingle()
  return { proUntil: (hospital?.pro_until as string | null | undefined) ?? null, profile: profileFromRow(row) }
}
