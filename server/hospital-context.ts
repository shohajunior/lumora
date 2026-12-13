import { getDb } from './db.js'

const TTL_MS = 10 * 60_000
const cache = new Map<string, { at: number; text: string }>()

export function formatHospitalContext(input: {
  departments: Array<{ id: string; name: string }>
  places: Array<{ name: string; department_id: string }>
  positions: string[]
}): string {
  const parts = input.departments.map((d) => {
    const places = input.places.filter((p) => p.department_id === d.id).map((p) => p.name)
    return places.length ? `${d.name} (${places.join(', ')})` : d.name
  })
  const roles = [...new Set(input.positions.filter(Boolean))]
  return [parts.join('; '), roles.length ? `roles: ${roles.join(', ')}` : ''].filter(Boolean).join('. ').slice(0, 1200)
}

export async function hospitalContext(hospitalId: string, now = Date.now()): Promise<string | undefined> {
  const hit = cache.get(hospitalId)
  if (hit && now - hit.at < TTL_MS) return hit.text
  try {
    const db = getDb()
    const { data: departments } = await db.from('departments').select('id, name').eq('hospital_id', hospitalId)
    const ids = (departments ?? []).map((d) => d.id)
    const [{ data: places }, { data: staff }] = await Promise.all([
      ids.length ? db.from('places').select('name, department_id').in('department_id', ids) : Promise.resolve({ data: [] }),
      db.from('staff').select('position').eq('hospital_id', hospitalId),
    ])
    const text = formatHospitalContext({
      departments: departments ?? [],
      places: (places ?? []) as Array<{ name: string; department_id: string }>,
      positions: (staff ?? []).map((s) => String(s.position)),
    })
    cache.set(hospitalId, { at: now, text })
    return text || undefined
  } catch {
    return undefined
  }
}
