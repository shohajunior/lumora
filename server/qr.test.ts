import { expect, test } from 'vitest'
import { toQrInfo, type QrRow, parseWebTarget } from './qr'

const placeRow: QrRow = {
  id: 'q1',
  kind: 'place',
  active: true,
  places: { id: 'p1', name: '214-palata', departments: { name: 'Kardiologiya', hospitals: { id: 'h1', name: 'Shifo klinikasi' } } },
  staff: null,
}
const staffRow: QrRow = {
  id: 'q2',
  kind: 'staff',
  active: true,
  places: null,
  staff: {
    id: 's1',
    full_name: 'Aziza Karimova',
    position: 'stomatolog',
    hospitals: { id: 'h1', name: 'Shifo klinikasi' },
    departments: { name: 'Stomatologiya' },
  },
}

test('a place QR maps to hospital, department and place', () => {
  expect(toQrInfo(placeRow)).toEqual({
    qrId: 'q1',
    kind: 'place',
    hospital: { id: 'h1', name: 'Shifo klinikasi' },
    department: { name: 'Kardiologiya' },
    place: { id: 'p1', name: '214-palata' },
    staff: null,
  })
})

test('a staff QR maps to the doctor', () => {
  const info = toQrInfo(staffRow)
  expect(info?.staff).toEqual({ id: 's1', fullName: 'Aziza Karimova', position: 'stomatolog' })
  expect(info?.department).toEqual({ name: 'Stomatologiya' })
  expect(info?.place).toBeNull()
})

test('an inactive or half-linked QR is not usable', () => {
  expect(toQrInfo({ ...placeRow, active: false })).toBeNull()
  expect(toQrInfo({ ...placeRow, places: null })).toBeNull()
})

test('placeLabelFor never contains a doctor name, only role and department', async () => {
  const { placeLabelFor } = await import('./qr')
  const staffInfo = toQrInfo(staffRow)!
  const label = placeLabelFor(staffInfo)
  expect(label).toBe('stomatolog · Stomatologiya')
  expect(label).not.toContain('Aziza')
  expect(label).not.toContain('Karimova')
  expect(placeLabelFor(toQrInfo(placeRow)!)).toBe('Kardiologiya · 214-palata')
})

test('parseWebTarget accepts only a well-formed website target', () => {
  const id = '00000000-0000-4000-8000-0000000000a1'
  expect(parseWebTarget(`web:shifo-klinikasi:staff:${id}`)).toEqual({ slug: 'shifo-klinikasi', kind: 'staff', id })
  expect(parseWebTarget(`web:shifo-klinikasi:room:${id}`)).toBeNull()
  expect(parseWebTarget('web:shifo-klinikasi:place:not-a-uuid')).toBeNull()
  expect(parseWebTarget(`web:Bad Slug:place:${id}`)).toBeNull()
  expect(parseWebTarget(`web:a:place:${id}:extra`)).toBeNull()
  expect(parseWebTarget('demo-ward-214')).toBeNull()
})
