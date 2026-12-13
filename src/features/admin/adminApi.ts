import { getSupabase } from '@/lib/supabase'

export class AdminApiError extends Error {
  readonly status: number
  readonly code: string
  constructor(status: number, code: string) {
    super(code)
    this.status = status
    this.code = code
  }
}

async function call<T>(method: 'GET' | 'POST', path: string, body?: unknown, retried = false): Promise<T> {
  const supabase = getSupabase()
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new AdminApiError(401, 'unauthorized')
  let res: Response
  try {
    res = await fetch(path, {
      method,
      headers: { ...(body === undefined ? {} : { 'content-type': 'application/json' }), authorization: `Bearer ${token}` },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    if (method === 'GET' && !retried) {
      await new Promise((r) => setTimeout(r, 800))
      return call<T>(method, path, body, true)
    }
    throw new AdminApiError(0, 'network')
  }
  if (!res.ok && !retried && (res.status === 401 || (method === 'GET' && res.status >= 500))) {
    if (res.status === 401) await supabase.auth.refreshSession()
    else await new Promise((r) => setTimeout(r, 800))
    return call<T>(method, path, body, true)
  }
  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { error?: { code?: string } } | null
    throw new AdminApiError(res.status, err?.error?.code ?? 'error')
  }
  return (await res.json()) as T
}

const post = <T>(path: string, body: unknown) => call<T>('POST', path, body)

export const decideQuarantine = (id: string, action: 'restore' | 'reject') => post<{ ok: true }>('/api/admin/quarantine', { id, action })

export const saveSettings = (chiefThreshold: number, directorThreshold: number) =>
  post<{ ok: true }>('/api/admin/settings', { chiefThreshold, directorThreshold })

export const requestDraft = (id: string, lang: 'uz' | 'ru' | 'en') => post<{ reply: string }>('/api/admin/draft-reply', { id, lang })

export const sendReply = (feedbackId: string, text: string) => post<{ ok: true }>('/api/admin/reply', { feedbackId, text })

export type WeeklyReport = {
  from: string
  to: string
  total: number
  problems: Array<{ category: string; title: string; where: string; note: string; count: number; prevCount: number; critical: number }>
  dynamics: Array<{ category: string; thisWeek: number; prevWeek: number }>
  actions: Array<{ text: string; owner: string; due: string }>
  generatedAt?: string
}

export const requestReport = (lang: 'uz' | 'ru' | 'en') => post<WeeklyReport>('/api/admin/report', { lang })

export const fetchReport = async (lang: 'uz' | 'ru' | 'en'): Promise<WeeklyReport | null> =>
  (await call<{ report: WeeklyReport | null }>('GET', `/api/admin/report?lang=${lang}`)).report

export type CardProfile = {
  about: string
  phone: string
  hours: string
  bookingUrl: string
  photoUrl: string
  services: Array<{ name: string; price: string }>
}

export const fetchProfile = () => call<{ pro: boolean; proUntil: string | null; profile: CardProfile }>('GET', '/api/admin/profile')

export const saveProfile = (profile: CardProfile) => post<{ ok: true; profile: CardProfile }>('/api/admin/profile', profile)
