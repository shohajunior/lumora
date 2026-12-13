import { HttpError } from './http.js'
import { getDb } from './db.js'

type Hospital = { id: string; name: string }

export type QrRow = {
  id: string
  kind: 'place' | 'staff'
  active: boolean
  places: { id: string; name: string; departments: { name: string; hospitals: Hospital } } | null
  staff: { id: string; full_name: string; position: string; hospitals: Hospital; departments: { name: string } | null } | null
}

export type QrInfo = {
  qrId: string
  kind: 'place' | 'staff'
  hospital: Hospital
  department: { name: string } | null
  place: { id: string; name: string } | null
  staff: { id: string; fullName: string; position: string } | null
}

export function toQrInfo(row: QrRow): QrInfo | null {
  if (!row.active) return null
  if (row.kind === 'place' && row.places) {
    const p = row.places
    return {
      qrId: row.id,
      kind: 'place',
      hospital: p.departments.hospitals,
      department: { name: p.departments.name },
      place: { id: p.id, name: p.name },
      staff: null,
    }
  }
  if (row.kind === 'staff' && row.staff) {
    const s = row.staff
    return {
      qrId: row.id,
      kind: 'staff',
      hospital: s.hospitals,
      department: s.departments ? { name: s.departments.name } : null,
      place: null,
      staff: { id: s.id, fullName: s.full_name, position: s.position },
    }
  }
  return null
}

export async function lookupQr(token: string): Promise<QrInfo> {
  const { data, error } = await getDb()
    .from('qr_codes')
    .select(
      'id, kind, active, places(id, name, departments(name, hospitals(id, name))), staff(id, full_name, position, hospitals(id, name), departments(name))',
    )
    .eq('token', token)
    .maybeSingle()
  if (error) throw new Error(`qr lookup failed: ${error.code ?? error.message}`)
  const info = data ? toQrInfo(data as unknown as QrRow) : null
  if (!info) throw new HttpError(404, 'qr_not_found')
  return info
}

export function placeLabelFor(info: QrInfo): string {
  if (info.staff) return [info.staff.position, info.department?.name].filter(Boolean).join(' · ')
  return [info.department?.name, info.place?.name].filter(Boolean).join(' · ')
}

export type WebTarget = { slug: string; kind: 'place' | 'staff'; id: string }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function parseWebTarget(token: string): WebTarget | null {
  const [prefix, slug, kind, id, ...extra] = token.split(':')
  if (prefix !== 'web' || extra.length || !slug || !/^[a-z0-9-]{1,80}$/.test(slug)) return null
  if ((kind !== 'place' && kind !== 'staff') || !id || !UUID.test(id)) return null
  return { slug, kind, id }
}

export async function lookupWebTarget(target: WebTarget): Promise<QrInfo> {
  const db = getDb()
  const { data: hospital } = await db.from('hospitals').select('id').eq('slug', target.slug).eq('is_public', true).maybeSingle()
  if (!hospital) throw new HttpError(404, 'qr_not_found')
  const { data } = await db
    .from('qr_codes')
    .select('token')
    .eq('kind', target.kind)
    .eq(target.kind === 'place' ? 'place_id' : 'staff_id', target.id)
    .eq('active', true)
    .limit(1)
    .maybeSingle()
  if (!data) throw new HttpError(404, 'qr_not_found')
  const info = await lookupQr(data.token as string)
  if (info.hospital.id !== hospital.id) throw new HttpError(404, 'qr_not_found')
  return info
}

export type ReviewTarget = { kind: 'place' | 'staff'; ref: string; label: string }

export async function reviewTargets(hospitalId: string): Promise<ReviewTarget[]> {
  const db = getDb()
  const { data: departments } = await db.from('departments').select('id, name').eq('hospital_id', hospitalId)
  const depName = new Map((departments ?? []).map((d) => [d.id as string, d.name as string]))
  const depIds = [...depName.keys()]
  const [{ data: places }, { data: staff }] = await Promise.all([
    depIds.length ? db.from('places').select('id, name, department_id').in('department_id', depIds) : Promise.resolve({ data: [] }),
    db.from('staff').select('id, full_name, position').eq('hospital_id', hospitalId),
  ])
  const placeIds = (places ?? []).map((p) => p.id as string)
  const staffIds = (staff ?? []).map((p) => p.id as string)
  const [{ data: placeCodes }, { data: staffCodes }] = await Promise.all([
    placeIds.length ? db.from('qr_codes').select('place_id').eq('active', true).in('place_id', placeIds) : Promise.resolve({ data: [] }),
    staffIds.length ? db.from('qr_codes').select('staff_id').eq('active', true).in('staff_id', staffIds) : Promise.resolve({ data: [] }),
  ])
  const hasPlace = new Set((placeCodes ?? []).map((c) => c.place_id as string))
  const hasStaff = new Set((staffCodes ?? []).map((c) => c.staff_id as string))
  const out: ReviewTarget[] = [
    ...(staff ?? []).filter((x) => hasStaff.has(x.id as string)).map((x) => ({ kind: 'staff' as const, ref: x.id as string, label: `${x.full_name} · ${x.position}` })),
    ...(places ?? []).filter((x) => hasPlace.has(x.id as string)).map((x) => ({ kind: 'place' as const, ref: x.id as string, label: [depName.get(x.department_id as string), x.name].filter(Boolean).join(' · ') })),
  ]
  return out.sort((a, b) => (a.kind === b.kind ? a.label.localeCompare(b.label) : a.kind === 'staff' ? -1 : 1))
}
