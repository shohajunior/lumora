import { useEffect, useState } from 'react'
import { getSupabase } from '@/lib/supabase'
import { FEED_COLUMNS, FEED_LIMIT, mergeFeed, type FeedRow } from './feed'

export type FeedStatus = 'loading' | 'live' | 'error'

export function useFeedbackFeed() {
  const [rows, setRows] = useState<FeedRow[]>([])
  const [status, setStatus] = useState<FeedStatus>('loading')

  const [lastInsertAt, setLastInsertAt] = useState<number | null>(null)

  useEffect(() => {
    const supabase = getSupabase()
    let active = true

    supabase
      .from('feedback')
      .select(FEED_COLUMNS)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(FEED_LIMIT)
      .then(({ data, error }) => {
        if (!active) return
        if (error) setStatus('error')
        else setRows((current) => (data as unknown as FeedRow[]).reduceRight((list, row) => mergeFeed(list, { eventType: 'INSERT', new: row }), current))
      })

    const channel = supabase
      .channel('feedback-feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'feedback' }, (payload) => {
        setRows((list) =>
          mergeFeed(list, {
            eventType: payload.eventType as 'INSERT' | 'UPDATE' | 'DELETE',
            new: payload.new as FeedRow,
            old: payload.old as { id: string },
          }),
        )
        if (payload.eventType === 'INSERT') setLastInsertAt(Date.now())
      })
      .subscribe((s) => {
        if (s === 'SUBSCRIBED') setStatus((prev) => (prev === 'error' ? prev : 'live'))
        if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') setStatus('error')
      })

    return () => {
      active = false
      void supabase.removeChannel(channel)
    }
  }, [])

  return { rows, status, lastInsertAt }
}
