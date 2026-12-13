import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { getSupabase } from '@/lib/supabase'

export type Role = 'doctor' | 'chief' | 'director' | 'moderator'

export type Profile = {
  role: Role
  hospital_id: string
  staff_id: string | null
  hospital: { name: string; city: string; district: string | null } | null
}

export type StaffState =
  | { status: 'loading' }
  | { status: 'signed_out' }
  | { status: 'no_profile'; session: Session }
  | { status: 'ready'; session: Session; profile: Profile }

export function useStaff(): StaffState {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined)

  useEffect(() => {
    const supabase = getSupabase()
    void supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user.id
  useEffect(() => {
    if (!userId) return
    let active = true
    const supabase = getSupabase()
    void (async () => {
      const { data } = await supabase.from('profiles').select('role, hospital_id, staff_id').eq('user_id', userId).maybeSingle()
      if (!active) return
      if (!data) return setProfile(null)
      const { data: h } = await supabase.from('hospitals').select('name, city, district').eq('id', data.hospital_id).maybeSingle()
      if (active) setProfile({ ...(data as Omit<Profile, 'hospital'>), hospital: h })
    })()
    return () => {
      active = false
    }
  }, [userId])

  if (session === undefined) return { status: 'loading' }
  if (session === null) return { status: 'signed_out' }
  if (profile === undefined) return { status: 'loading' }
  if (profile === null) return { status: 'no_profile', session }
  return { status: 'ready', session, profile }
}

export async function signOut() {
  await getSupabase().auth.signOut()
}
