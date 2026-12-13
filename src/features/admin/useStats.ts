import { useEffect, useState } from 'react'
import { getSupabase } from '@/lib/supabase'
import { STAT_COLUMNS, type ReplyStat, type StatRow } from './stats'

export type StatsState = { rows: StatRow[]; replies: ReplyStat[]; ready: boolean }

export function useStats(version: string, enabled: boolean): StatsState {
  const [state, setState] = useState<StatsState>({ rows: [], replies: [], ready: false })

  useEffect(() => {
    if (!enabled) return
    let active = true
    const supabase = getSupabase()
    const since = new Date(Date.now() - 62 * 86400_000).toISOString()
    const timer = setTimeout(() => {
      void Promise.all([
        supabase.from('feedback').select(STAT_COLUMNS).is('deleted_at', null).gte('created_at', since).order('created_at', { ascending: false }).limit(3000),
        supabase.from('replies').select('feedback_id, created_at').gte('created_at', since).limit(3000),
      ]).then(([f, r]) => {
        if (!active) return
        const rows = ((f.data ?? []) as unknown as Array<Record<string, unknown>>).map((x) => ({ ...x, credibility: Number(x.credibility ?? 0) })) as unknown as StatRow[]
        setState({ rows, replies: (r.data ?? []) as ReplyStat[], ready: true })
      })
    }, 400)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [version, enabled])

  return state
}
