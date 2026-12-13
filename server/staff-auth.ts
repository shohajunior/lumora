import { getDb } from './db.js'
import { HttpError } from './http.js'

export type StaffRole = 'doctor' | 'chief' | 'director' | 'moderator'

export type StaffContext = { userId: string; role: StaffRole; hospitalId: string; staffId: string | null }

export function bearerToken(req: Request): string {
  const header = req.headers.get('authorization') ?? ''
  return header.startsWith('Bearer ') ? header.slice(7).trim() : ''
}

export async function requireStaff(req: Request, roles: StaffRole[]): Promise<StaffContext> {
  const token = bearerToken(req)
  if (!token) throw new HttpError(401, 'unauthorized')
  const db = getDb()
  const { data, error } = await db.auth.getUser(token)
  if (error || !data.user) throw new HttpError(401, 'unauthorized')
  const { data: profile } = await db
    .from('profiles')
    .select('role, hospital_id, staff_id')
    .eq('user_id', data.user.id)
    .maybeSingle()
  if (!profile || !roles.includes(profile.role as StaffRole)) throw new HttpError(403, 'forbidden')
  return { userId: data.user.id, role: profile.role as StaffRole, hospitalId: profile.hospital_id, staffId: profile.staff_id }
}
